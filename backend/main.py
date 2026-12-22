import json
from contextlib import asynccontextmanager
from typing import Dict, List, Optional

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from scheduler import (
    classify_delay,
    explain_factors,
    generate_schedule_suggestions,
    predict_single,
    shift_time_str,
)
from schemas import (
    HealthResponse,
    PredictDelayRequest,
    PredictDelayResponse,
    RetrainResponse,
    StationInfo,
    SuggestScheduleRequest,
    SuggestScheduleResponse,
    TrainRecord,
)
from train_model import (
    ALL_FEATURES,
    DATA_PATH,
    METRICS_PATH,
    MODEL_PATH,
    train_and_save,
)

STATIONS: List[Dict] = [
    {"code": "NDLS", "name": "New Delhi", "city": "Delhi", "zone": "NR", "platforms": 16},
    {"code": "AGC", "name": "Agra Cantt", "city": "Agra", "zone": "NCR", "platforms": 6},
    {"code": "BPL", "name": "Bhopal Jn", "city": "Bhopal", "zone": "WCR", "platforms": 6},
    {"code": "NGP", "name": "Nagpur Jn", "city": "Nagpur", "zone": "CR", "platforms": 8},
    {"code": "MMCT", "name": "Mumbai Central", "city": "Mumbai", "zone": "WR", "platforms": 9},
]

# Approximate corridor distance lookup (used when caller omits distance_km)
STATION_KM_OFFSET = {"NDLS": 0, "AGC": 188, "BPL": 707, "NGP": 1095, "MMCT": 1384}

app_state: Dict = {
    "model": None,
    "metrics": None,
    "trains_df": None,
}


def load_artifacts() -> None:
    if DATA_PATH.exists():
        df = pd.read_csv(DATA_PATH, dtype={"train_number": str})
        app_state["trains_df"] = df
    if not MODEL_PATH.exists():
        # Auto-train on first startup if model file is missing
        metrics = train_and_save()
        app_state["metrics"] = metrics
    if MODEL_PATH.exists():
        app_state["model"] = joblib.load(MODEL_PATH)
    if METRICS_PATH.exists():
        app_state["metrics"] = json.loads(METRICS_PATH.read_text(encoding="utf-8"))


@asynccontextmanager
async def lifespan(_app: FastAPI):
    load_artifacts()
    yield


app = FastAPI(
    title="RailPulse AI — Delay Prediction API",
    description=(
        "FastAPI backend powered by a Random Forest model trained on a 5-station, "
        "20-train railway dataset. Predicts delays and suggests schedule adjustments."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _require_model():
    if app_state["model"] is None:
        raise HTTPException(
            status_code=503,
            detail="Delay prediction model is not loaded. Run train_model.py or call POST /retrain.",
        )
    return app_state["model"]


def _resolve_features(req: PredictDelayRequest):
    df: pd.DataFrame = app_state["trains_df"]
    train_name = None
    dep_time = None
    arr_time = None
    base: Dict = {}

    if req.train_number:
        matches = df[df["train_number"] == req.train_number.strip()]
        if matches.empty:
            raise HTTPException(
                status_code=404,
                detail=f"Train '{req.train_number}' not found in trains.csv.",
            )
        row = matches.iloc[0].to_dict()
        train_name = row["train_name"]
        dep_time = row["scheduled_departure"]
        arr_time = row["scheduled_arrival"]
        for col in ALL_FEATURES:
            base[col] = row[col]
    else:
        # Sensible defaults when predicting a hypothetical/custom train run
        base = {
            "train_type": "Express",
            "origin": "NDLS",
            "destination": "MMCT",
            "departure_hour": 12,
            "halt_minutes": 18,
            "distance_km": None,
            "day_of_week": 2,
            "weather": "Clear",
            "congestion_level": 3,
            "track_condition": "Good",
            "passenger_load_pct": 80,
        }

    # Apply explicit overrides from request payload
    for col in ALL_FEATURES:
        val = getattr(req, col, None)
        if val is not None:
            base[col] = val

    if base["origin"] == base["destination"]:
        raise HTTPException(
            status_code=422,
            detail="Origin and destination must be different stations.",
        )

    if base["distance_km"] is None:
        base["distance_km"] = abs(
            STATION_KM_OFFSET[base["destination"]] - STATION_KM_OFFSET[base["origin"]]
        )

    if dep_time is None:
        dep_time = f"{int(base['departure_hour']):02d}:00"
    if arr_time is None:
        est_hours = max(2, round(int(base["distance_km"]) / 80))
        arr_time = shift_time_str(dep_time, est_hours)

    return train_name, dep_time, arr_time, base


@app.get("/", tags=["Info"])
def root():
    return {
        "service": "RailPulse AI — Delay Prediction API",
        "docs": "/docs",
        "health": "/health",
        "endpoints": [
            "GET /stations",
            "GET /trains",
            "POST /predict-delay",
            "POST /suggest-schedule",
            "POST /retrain",
        ],
    }


@app.get("/health", response_model=HealthResponse, tags=["Info"])
def health():
    df = app_state["trains_df"]
    return {
        "status": "ok" if app_state["model"] is not None else "degraded",
        "model_loaded": app_state["model"] is not None,
        "stations_count": len(STATIONS),
        "trains_count": int(len(df)) if df is not None else 0,
        "model_metrics": app_state["metrics"],
    }


@app.get("/stations", response_model=List[StationInfo], tags=["Data"])
def list_stations():
    return STATIONS


@app.get("/trains", response_model=List[TrainRecord], tags=["Data"])
def list_trains(
    origin: Optional[str] = Query(default=None, description="Filter by origin code (e.g. NDLS)"),
    destination: Optional[str] = Query(default=None, description="Filter by destination code"),
    train_type: Optional[str] = Query(default=None, description="Filter by train type"),
):
    df: pd.DataFrame = app_state["trains_df"].copy()
    if origin:
        df = df[df["origin"].str.upper() == origin.upper()]
    if destination:
        df = df[df["destination"].str.upper() == destination.upper()]
    if train_type:
        df = df[df["train_type"].str.lower() == train_type.lower()]
    return df.to_dict(orient="records")


@app.post("/predict-delay", response_model=PredictDelayResponse, tags=["Prediction"])
def predict_delay(payload: PredictDelayRequest):
    model = _require_model()
    train_name, _dep, _arr, features = _resolve_features(payload)
    predicted = predict_single(model, features)
    status, risk = classify_delay(predicted)

    return {
        "train_number": payload.train_number,
        "train_name": train_name,
        "predicted_delay_minutes": predicted,
        "status": status,
        "risk_level": risk,
        "contributing_factors": explain_factors(features),
        "features_used": features,
    }


@app.post("/suggest-schedule", response_model=SuggestScheduleResponse, tags=["Scheduling"])
def suggest_schedule(payload: SuggestScheduleRequest):
    model = _require_model()
    train_name, dep_time, arr_time, features = _resolve_features(payload)
    suggestion = generate_schedule_suggestions(
        pipeline=model,
        base_features=features,
        current_departure=dep_time,
        current_arrival=arr_time,
        max_shift_hours=payload.max_shift_hours,
    )

    return {
        "train_number": payload.train_number,
        "train_name": train_name,
        **suggestion,
    }


@app.post("/retrain", response_model=RetrainResponse, tags=["Admin"])
def retrain():
    metrics = train_and_save()
    load_artifacts()
    return {
        "status": "ok",
        "message": "Random Forest model retrained and reloaded from data/trains.csv.",
        "metrics": metrics,
    }

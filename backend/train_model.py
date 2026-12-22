import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import KFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "trains.csv"
MODELS_DIR = BASE_DIR / "models"
MODEL_PATH = MODELS_DIR / "delay_model.joblib"
METRICS_PATH = MODELS_DIR / "model_metrics.json"

CATEGORICAL_FEATURES = [
    "train_type",
    "origin",
    "destination",
    "weather",
    "track_condition",
]

NUMERIC_FEATURES = [
    "departure_hour",
    "halt_minutes",
    "distance_km",
    "day_of_week",
    "congestion_level",
    "passenger_load_pct",
]

ALL_FEATURES = CATEGORICAL_FEATURES + NUMERIC_FEATURES
TARGET_COLUMN = "delay_minutes"


def build_pipeline() -> Pipeline:
    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
            ("num", "passthrough", NUMERIC_FEATURES),
        ]
    )
    model = RandomForestRegressor(
        n_estimators=100,
        max_depth=6,
        random_state=42,
    )
    return Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("model", model),
        ]
    )


def train_and_save() -> dict:
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Dataset not found at {DATA_PATH}")

    df = pd.read_csv(DATA_PATH)
    X = df[ALL_FEATURES]
    y = df[TARGET_COLUMN]

    # Hold-out split (small dataset: 80% train / 20% test)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    eval_pipeline = build_pipeline()
    eval_pipeline.fit(X_train, y_train)
    y_pred = eval_pipeline.predict(X_test)

    holdout_mae = float(mean_absolute_error(y_test, y_pred))
    holdout_rmse = float(np.sqrt(mean_squared_error(y_test, y_pred)))
    holdout_r2 = float(r2_score(y_test, y_pred)) if len(y_test) > 1 else 0.0

    # 5-fold cross-validation across all 20 records for a fairer estimate
    cv_pipeline = build_pipeline()
    kf = KFold(n_splits=min(5, len(df)), shuffle=True, random_state=42)
    cv_mae_scores = -cross_val_score(
        cv_pipeline, X, y, cv=kf, scoring="neg_mean_absolute_error"
    )
    cv_mae_mean = float(cv_mae_scores.mean())
    cv_mae_std = float(cv_mae_scores.std())

    # Fit final model on all 20 trains for serving
    final_pipeline = build_pipeline()
    final_pipeline.fit(X, y)

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(final_pipeline, MODEL_PATH)

    metrics = {
        "rows": int(len(df)),
        "features": ALL_FEATURES,
        "target": TARGET_COLUMN,
        "holdout_test_size": int(len(X_test)),
        "holdout_mae_minutes": round(holdout_mae, 2),
        "holdout_rmse_minutes": round(holdout_rmse, 2),
        "holdout_r2": round(holdout_r2, 3),
        "cv_5fold_mae_mean_minutes": round(cv_mae_mean, 2),
        "cv_5fold_mae_std_minutes": round(cv_mae_std, 2),
        "note": "Trained on a compact 20-train demo CSV; expect wider variance than production data.",
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    return metrics


if __name__ == "__main__":
    results = train_and_save()
    print(f"Saved Random Forest pipeline to: {MODEL_PATH}")
    print(json.dumps(results, indent=2))

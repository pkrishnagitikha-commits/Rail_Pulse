# RailPulse AI — Delay Prediction Backend (FastAPI + Random Forest)

A lightweight Python FastAPI backend that trains a **Random Forest Regressor** on a 5-station, 20-train CSV dataset (`data/trains.csv`) to predict train delays and suggest schedule adjustments.

## Structure

```text
backend/
├── data/trains.csv           # 5 stations (NDLS, AGC, BPL, NGP, MMCT), 20 trains
├── models/
│   ├── delay_model.joblib    # Generated Random Forest pipeline
│   └── model_metrics.json    # Evaluation metrics (holdout + 5-fold CV)
├── main.py                   # FastAPI application & endpoints
├── scheduler.py              # Schedule-change suggestion engine
├── schemas.py                # Pydantic request/response models
├── train_model.py            # Random Forest training & evaluation script
└── requirements.txt
```

## Setup & Run

```powershell
cd backend

# 1. Create and activate a virtual environment
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# 2. Install dependencies
pip install -r requirements.txt

# 3. Train the Random Forest model
python train_model.py

# 4. Start the FastAPI server
uvicorn main:app --reload --port 8000
```

Interactive Swagger docs: `http://127.0.0.1:8000/docs`

## Endpoints

- `GET /health` — Service status, model loaded flag, counts, and metrics
- `GET /stations` — List the 5 stations
- `GET /trains` — List the 20 trains (optional `?origin=NDLS&destination=MMCT&train_type=Superfast`)
- `POST /predict-delay` — Predict delay in minutes (pass a `train_number` with optional overrides, or full custom features)
- `POST /suggest-schedule` — Predict delay and recommend an adjusted departure window + halt buffer
- `POST /retrain` — Retrain and hot-reload the model from `data/trains.csv`

### Example Requests

**Predict delay for train `12627` under Storm weather:**
```bash
curl -X POST http://127.0.0.1:8000/predict-delay \
  -H "Content-Type: application/json" \
  -d '{"train_number": "12627", "weather": "Storm", "congestion_level": 5}'
```

**Suggest a schedule change for train `12289`:**
```bash
curl -X POST http://127.0.0.1:8000/suggest-schedule \
  -H "Content-Type: application/json" \
  -d '{"train_number": "12289", "max_shift_hours": 3}'
```

## Note on Model Scope
The model is trained directly on the compact 20-train demo CSV (`data/trains.csv`), so evaluation metrics will have wider variance than a large production historical dataset. You can expand `data/trains.csv` with more rows and call `POST /retrain` to improve accuracy.

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pathlib import Path
import os
import pandas as pd

from src.predict import predict_yield

# ======================
# PATHS
# ======================
BASE_DIR = Path(__file__).resolve().parents[1]
FEEDBACK_LOG = BASE_DIR / "data" / "feedback" / "predictions_log.csv"

# ======================
# APP
# ======================
app = FastAPI(
    title="Crop Yield Prediction API",
    description="ML-powered crop yield forecasting API",
    version="1.0.0",
)

# ======================
# CORS
# ======================
# Set ALLOWED_ORIGINS env var in production, e.g.:
#   ALLOWED_ORIGINS=https://your-app.vercel.app
_raw_origins = os.getenv("ALLOWED_ORIGINS", "")
EXTRA_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()]

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    *EXTRA_ORIGINS,
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ======================
# SCHEMAS
# ======================
class PredictionInput(BaseModel):
    crop: str = Field(..., description="Crop type, e.g. 'maize'")
    temperature: float = Field(..., ge=0, le=60, description="Mean temperature in °C")
    rainfall: float = Field(..., ge=0, le=10000, description="Annual rainfall in mm")


class PredictionResult(BaseModel):
    crop: str
    predicted_yield: float
    confidence: str
    distance: float
    validation: str
    warnings: list[str]


class CropInfo(BaseModel):
    id: str
    label: str
    icon: str
    color: str


class HistoryRecord(BaseModel):
    timestamp: str
    crop: str
    temperature: float
    rainfall: float
    predicted_yield: float
    confidence: str
    distance: float


# ======================
# SUPPORTED CROPS
# ======================
SUPPORTED_CROPS: list[CropInfo] = [
    CropInfo(id="maize",       label="Maize",   icon="Sprout",   color="#E8A020"),
    CropInfo(id="rice, paddy", label="Rice",    icon="Leaf",     color="#6B9E4E"),
    CropInfo(id="cassava",     label="Cassava", icon="TreePine", color="#8B6914"),
]

# ======================
# ROOT
# ======================
@app.get("/")
def home():
    return {"message": "Crop Yield Prediction API Running", "version": "1.0.0"}


# ======================
# CROPS ENDPOINT
# ======================
@app.get("/crops", response_model=list[CropInfo])
def get_crops():
    """Return the list of supported crops with UI metadata."""
    return SUPPORTED_CROPS


# ======================
# PREDICTION ENDPOINT
# ======================
@app.post("/predict", response_model=PredictionResult)
def predict(data: PredictionInput):
    """Run yield prediction for the given crop and climate conditions."""
    supported_ids = [c.id for c in SUPPORTED_CROPS]
    if data.crop.lower() not in supported_ids:
        raise HTTPException(
            status_code=422,
            detail=f"Unsupported crop '{data.crop}'. Supported: {supported_ids}",
        )

    try:
        result = predict_yield(
            crop=data.crop,
            temperature=data.temperature,
            rainfall=data.rainfall,
        )
        return result
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ======================
# HISTORY ENDPOINT
# ======================
@app.get("/history", response_model=list[HistoryRecord])
def get_history(limit: int = 20):
    """Return the most recent prediction logs (newest first)."""
    if not FEEDBACK_LOG.exists():
        return []

    try:
        df = pd.read_csv(FEEDBACK_LOG)
        df = df.sort_values("timestamp", ascending=False).head(limit)
        records = df.fillna("").to_dict(orient="records")
        return records
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
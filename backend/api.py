import os
import joblib
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import pandas as pd
import numpy as np
from contextlib import asynccontextmanager


model_bundle = None
feature_columns = None
categorical_columns = None
numeric_columns = None
target = None
dataset_df = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global model_bundle, feature_columns, categorical_columns, numeric_columns, target, dataset_df

    backend_dir = os.path.dirname(__file__)
    model_path = os.path.join(backend_dir, "artifacts", "model.joblib")
    csv_path = os.path.join(backend_dir, "synthetic_bridge_fee_dataset_20k_with_tokens.csv")

    try:
        model_bundle = joblib.load(model_path)
        pipeline = model_bundle["pipeline"]
        feature_columns = model_bundle["feature_columns"]
        categorical_columns = model_bundle.get("categorical_columns", [])
        numeric_columns = model_bundle.get("numeric_columns", [])
        target = model_bundle["target"]

        dataset_df = pd.read_csv(csv_path)
        print(f"API ready: features={len(feature_columns)}, records={len(dataset_df)}")
    except Exception as e:
        print(f"ERROR loading model/dataset: {e}")
        raise e

    yield


app = FastAPI(title="Bridge Fee Prediction API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictionRequest(BaseModel):
    source_chain: str
    destination_chain: str
    token: str
    bridge: Optional[str] = None


class PredictionResponse(BaseModel):
    bridge: str
    predicted_total_fee_usd: float
    confidence: Optional[float] = None


class CompareRequest(BaseModel):
    source_chain: str
    destination_chain: str
    token: str
    bridges: Optional[List[str]] = None


class CompareResponse(BaseModel):
    predictions: List[PredictionResponse]
    best_bridge: str
    best_fee: float


@app.get("/health")
async def health():
    return {
        "status": "healthy" if model_bundle is not None else "unhealthy",
        "model_loaded": model_bundle is not None,
        "dataset_loaded": dataset_df is not None,
        "feature_count": len(feature_columns) if feature_columns else 0,
        "dataset_size": len(dataset_df) if dataset_df is not None else 0,
    }


@app.get("/model/info")
async def model_info():
    if not model_bundle or dataset_df is None:
        raise HTTPException(status_code=503, detail="Model or dataset not loaded")
    return {
        "feature_columns": feature_columns,
        "categorical_columns": categorical_columns,
        "numeric_columns": numeric_columns,
        "target": target,
        "available_chains": sorted(dataset_df["source_chain"].dropna().unique().tolist()) if "source_chain" in dataset_df.columns else [],
        "available_tokens": sorted(dataset_df["token"].dropna().unique().tolist()) if "token" in dataset_df.columns else [],
        "available_bridges": sorted(dataset_df["bridge"].dropna().unique().tolist()) if "bridge" in dataset_df.columns else [],
    }


def build_feature_row(user_input: Dict[str, Any]) -> pd.DataFrame:
    data = {col: np.nan for col in feature_columns}
    for key in ["source_chain", "destination_chain", "token", "bridge"]:
        if key in data:
            data[key] = user_input.get(key)
    return pd.DataFrame([data], columns=feature_columns)


def get_available_bridges(source_chain: str, destination_chain: str, token: str) -> List[str]:
    subset = dataset_df.copy()
    if "source_chain" in dataset_df.columns:
        subset = subset[subset["source_chain"] == source_chain]
    if "destination_chain" in dataset_df.columns:
        subset = subset[subset["destination_chain"] == destination_chain]
    if "token" in dataset_df.columns:
        subset = subset[subset["token"] == token]
    bridges = []
    if "bridge" in subset.columns:
        bridges = sorted(subset["bridge"].dropna().unique().tolist())
    if not bridges and "bridge" in dataset_df.columns:
        bridges = sorted(dataset_df["bridge"].dropna().unique().tolist())
    return bridges


@app.get("/bridges/{source_chain}/{destination_chain}/{token}")
async def available_bridges(source_chain: str, destination_chain: str, token: str):
    bridges = get_available_bridges(source_chain, destination_chain, token)
    if not bridges:
        raise HTTPException(status_code=404, detail="No bridges found for the specified route and token")
    return {
        "source_chain": source_chain,
        "destination_chain": destination_chain,
        "token": token,
        "available_bridges": bridges,
        "count": len(bridges),
    }


@app.post("/predict", response_model=PredictionResponse)
async def predict_fee(request: PredictionRequest):
    if not model_bundle:
        raise HTTPException(status_code=503, detail="Model not loaded")
    user_input = {
        "source_chain": request.source_chain,
        "destination_chain": request.destination_chain,
        "token": request.token,
        "bridge": request.bridge,
    }
    feature_row = build_feature_row(user_input)
    pipeline = model_bundle["pipeline"]
    prediction = pipeline.predict(feature_row)[0]
    return PredictionResponse(bridge=request.bridge or "unknown", predicted_total_fee_usd=float(prediction))


@app.post("/compare", response_model=CompareResponse)
async def compare_bridges(request: CompareRequest):
    if not model_bundle:
        raise HTTPException(status_code=503, detail="Model not loaded")
    if request.bridges:
        bridges_to_compare = request.bridges
    else:
        bridges_to_compare = get_available_bridges(request.source_chain, request.destination_chain, request.token)
    if not bridges_to_compare:
        raise HTTPException(status_code=400, detail="No bridges available for the specified route and token")
    pipeline = model_bundle["pipeline"]
    predictions: List[PredictionResponse] = []
    for bridge in bridges_to_compare:
        user_input = {
            "source_chain": request.source_chain,
            "destination_chain": request.destination_chain,
            "token": request.token,
            "bridge": bridge,
        }
        feature_row = build_feature_row(user_input)
        prediction = pipeline.predict(feature_row)[0]
        predictions.append(PredictionResponse(bridge=bridge, predicted_total_fee_usd=float(prediction)))
    predictions.sort(key=lambda x: x.predicted_total_fee_usd)
    return CompareResponse(predictions=predictions, best_bridge=predictions[0].bridge, best_fee=predictions[0].predicted_total_fee_usd)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.api:app", host="0.0.0.0", port=8000, reload=True)



from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .predictor import EVPredictor
from .presets import PRESETS
from .schemas import (
    HealthResponse,
    PredictionRequest,
    PredictionResponse,
    PresetsResponse,
)

VERSION = "1.0.0"


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.predictor = EVPredictor()
    yield


app = FastAPI(title="Used EV Battery Health & Range Estimator", version=VERSION, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
def validation_error_handler(_request: Request, exc: RequestValidationError):
    # Drop `input`: it can contain NaN/Infinity, which is not JSON-serializable.
    detail = [
        {
            "loc": list(error.get("loc", [])),
            "msg": error.get("msg", "Invalid input"),
            "type": error.get("type", "value_error"),
        }
        for error in exc.errors()
    ]
    return JSONResponse(status_code=422, content={"detail": detail})


@app.get("/health", response_model=HealthResponse)
def health(request: Request):
    return HealthResponse(
        status="ok",
        models_loaded=request.app.state.predictor.models_loaded,
        version=VERSION,
    )


@app.get("/presets", response_model=PresetsResponse)
def presets():
    return PresetsResponse(presets=PRESETS)


@app.post("/predict", response_model=PredictionResponse)
def predict(payload: PredictionRequest, request: Request):
    predictor = request.app.state.predictor
    if not predictor.models_loaded:
        raise HTTPException(status_code=503, detail="Models are not loaded")
    return predictor.predict(payload)

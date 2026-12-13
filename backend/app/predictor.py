import logging
import math
import subprocess
import sys
from pathlib import Path

import joblib
import pandas as pd

from .schemas import (
    DegradationDriver,
    PredictionRequest,
    PredictionResponse,
    Verdict,
)

logger = logging.getLogger(__name__)

ARTIFACT_DIR = Path(__file__).resolve().parents[2] / "ml" / "artifacts"
TRAIN_SCRIPT = Path(__file__).resolve().parents[2] / "ml" / "generate_and_train.py"
CHEMISTRY = {"LFP": 0, "NMC": 1}
DRIVING_STYLE = {"city": 0, "mixed": 1, "highway": 2}


class EVPredictor:
    def __init__(self):
        self.models_loaded = False
        self.soh_bundle = None
        self.range_bundle = None
        try:
            self._ensure_artifacts()
            self.models_loaded = True
        except Exception:
            logger.exception("Failed to load ML artifacts from %s", ARTIFACT_DIR)

    @staticmethod
    def _train():
        logger.warning("ML artifacts missing or unreadable; training them now with %s", TRAIN_SCRIPT)
        subprocess.run([sys.executable, str(TRAIN_SCRIPT)], check=True)

    def _load_bundles(self):
        self.soh_bundle = joblib.load(ARTIFACT_DIR / "soh_model.joblib")
        self.range_bundle = joblib.load(ARTIFACT_DIR / "range_model.joblib")

    def _ensure_artifacts(self):
        # First run on a fresh clone (or a version mismatch) rebuilds instead of failing.
        required = [ARTIFACT_DIR / "soh_model.joblib", ARTIFACT_DIR / "range_model.joblib"]
        if any(not path.exists() for path in required):
            self._train()
        try:
            self._load_bundles()
        except Exception:
            logger.warning("ML artifacts could not be loaded; retraining", exc_info=True)
            self._train()
            self._load_bundles()

    @staticmethod
    def _clamp_finite(value, low, high):
        if math.isnan(value):
            value = low
        return round(min(max(value, low), high), 1)

    @staticmethod
    def _predict(bundle, row):
        # Build the frame in the artifact's stored order so inference matches training.
        frame = pd.DataFrame([{feature: row[feature] for feature in bundle["features"]}])
        return float(bundle["model"].predict(frame)[0])

    def predict(self, request: PredictionRequest) -> PredictionResponse:
        row = request.model_dump()
        row["battery_chemistry"] = CHEMISTRY[request.battery_chemistry]
        row["driving_style"] = DRIVING_STYLE[request.driving_style]

        soh = self._clamp_finite(self._predict(self.soh_bundle, row), 55.0, 99.8)
        row["soh_pct"] = soh

        rated = request.factory_rated_range_km
        real_range = self._clamp_finite(self._predict(self.range_bundle, row), 60.0, rated)
        degraded = round(rated * soh / 100, 1)
        loss = self._clamp_finite((rated - real_range) / rated * 100, 0.0, 90.0)

        return PredictionResponse(
            predicted_soh_pct=soh,
            predicted_real_world_range_km=real_range,
            degraded_rated_range_km=degraded,
            total_range_loss_pct=loss,
            degradation_drivers=self._drivers(request),
            verdict=self._verdict(soh),
        )

    @staticmethod
    def _drivers(request: PredictionRequest) -> list[DegradationDriver]:
        style_bias = {"city": 0.15, "mixed": 0.35, "highway": 0.6}[request.driving_style]
        candidates = [
            (request.vehicle_age_years / 10, "Calendar Age",
             f"{request.vehicle_age_years:.1f} years of calendar aging reduce usable capacity."),
            (request.charge_cycles / 2000, "Charge Cycles",
             f"{request.charge_cycles:.0f} charge cycles add cumulative electrode wear."),
            (max(request.avg_temp_c - 25, 0) / 20, "Ambient Heat",
             f"{request.avg_temp_c:.0f}°C ambient heat accelerates calendar degradation."),
            (request.dc_fast_charge_pct / 100, "DC Fast Charging",
             f"{request.dc_fast_charge_pct:.0f}% fast-charging share adds thermal stress."),
            (0.55 if request.battery_chemistry == "NMC" else 0.15, "Battery Chemistry",
             f"{request.battery_chemistry} chemistry shapes its degradation profile."),
            (0.6 * style_bias + 0.4 * request.ac_usage_pct / 100, "Driving & AC Load",
             f"{request.driving_style.title()} driving with {request.ac_usage_pct:.0f}% AC use lowers real-world range."),
        ]
        drivers = []
        for score, factor, explanation in sorted(candidates, reverse=True)[:3]:
            impact = "High" if score >= 0.6 else "Moderate" if score >= 0.35 else "Low"
            drivers.append(DegradationDriver(factor=factor, impact=impact, explanation=explanation))
        return drivers

    @staticmethod
    def _verdict(soh: float) -> Verdict:
        if soh >= 88:
            return Verdict(
                label="Healthy Buy",
                severity="healthy",
                summary="Battery health is strong for its age; range loss is within expected bounds.",
            )
        if soh >= 80:
            return Verdict(
                label="Fair — Negotiate Price",
                severity="warning",
                summary="Moderate degradation; use the estimated range loss to negotiate the asking price.",
            )
        return Verdict(
            label="High Degradation Risk",
            severity="danger",
            summary="Significant battery degradation; budget for a replacement or choose another vehicle.",
        )

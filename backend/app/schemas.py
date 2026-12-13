from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PredictionRequest(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    vehicle_age_years: float = Field(ge=0.5, le=10.0)
    odometer_km: float = Field(ge=1000, le=200000)
    charge_cycles: float = Field(ge=10, le=2000)
    battery_chemistry: Literal["LFP", "NMC"]
    avg_temp_c: float = Field(ge=15, le=45)
    dc_fast_charge_pct: float = Field(ge=0, le=100)
    factory_rated_range_km: float = Field(ge=200, le=700)
    driving_style: Literal["city", "mixed", "highway"]
    ac_usage_pct: float = Field(ge=0, le=100)


class DegradationDriver(BaseModel):
    factor: str
    impact: Literal["High", "Moderate", "Low"]
    explanation: str


class Verdict(BaseModel):
    label: Literal["Healthy Buy", "Fair — Negotiate Price", "High Degradation Risk"]
    severity: Literal["healthy", "warning", "danger"]
    summary: str


class PredictionResponse(BaseModel):
    predicted_soh_pct: float
    predicted_real_world_range_km: float
    degraded_rated_range_km: float
    total_range_loss_pct: float
    degradation_drivers: list[DegradationDriver]
    verdict: Verdict


class PresetItem(BaseModel):
    id: str
    name: str
    description: str
    request: PredictionRequest


class PresetsResponse(BaseModel):
    presets: list[PresetItem]


class HealthResponse(BaseModel):
    status: str
    models_loaded: bool
    version: str

import json

import pytest
from fastapi.testclient import TestClient

from backend.app.main import app


BASE_REQUEST = {
    "vehicle_age_years": 3.0,
    "odometer_km": 28000,
    "charge_cycles": 180,
    "battery_chemistry": "LFP",
    "avg_temp_c": 24,
    "dc_fast_charge_pct": 5,
    "factory_rated_range_km": 420,
    "driving_style": "city",
    "ac_usage_pct": 35,
}


def payload(**overrides):
    return {**BASE_REQUEST, **overrides}


def expected_verdict(soh):
    if soh >= 88.0:
        return "Healthy Buy", "healthy"
    if soh >= 80.0:
        return "Fair — Negotiate Price", "warning"
    return "High Degradation Risk", "danger"


@pytest.fixture(scope="module")
def client():
    # Entering the context manager runs FastAPI's lifespan and loads the models once.
    with TestClient(app) as test_client:
        yield test_client


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["models_loaded"] is True


def test_presets(client):
    response = client.get("/presets")
    assert response.status_code == 200
    presets = response.json()["presets"]
    assert len(presets) == 3
    assert {preset["id"] for preset in presets} == {
        "city_lfp",
        "highway_nmc",
        "hot_fastcharge_suv",
    }


@pytest.mark.parametrize(
    "label,overrides",
    [
        (
            "min",
            {
                "vehicle_age_years": 0.5,
                "odometer_km": 1000,
                "charge_cycles": 10,
                "avg_temp_c": 15,
                "dc_fast_charge_pct": 0,
                "factory_rated_range_km": 200,
                "ac_usage_pct": 0,
            },
        ),
        (
            "max",
            {
                "vehicle_age_years": 10.0,
                "odometer_km": 200000,
                "charge_cycles": 2000,
                "battery_chemistry": "NMC",
                "avg_temp_c": 45,
                "dc_fast_charge_pct": 100,
                "factory_rated_range_km": 700,
                "driving_style": "highway",
                "ac_usage_pct": 100,
            },
        ),
    ],
)
def test_predict_bounds(client, label, overrides):
    response = client.post("/predict", json=payload(**overrides))
    assert response.status_code == 200, (label, response.text)
    body = response.json()
    assert 55.0 <= body["predicted_soh_pct"] <= 99.8
    assert 60.0 <= body["predicted_real_world_range_km"] <= overrides.get("factory_rated_range_km", 420)
    expected_label, expected_severity = expected_verdict(body["predicted_soh_pct"])
    assert body["verdict"]["label"] == expected_label
    assert body["verdict"]["severity"] == expected_severity


def test_predict_presets_and_verdict_thresholds(client):
    presets = client.get("/presets").json()["presets"]
    severities = {}
    for preset in presets:
        response = client.post("/predict", json=preset["request"])
        assert response.status_code == 200, (preset["id"], response.text)
        body = response.json()
        expected_label, expected_severity = expected_verdict(body["predicted_soh_pct"])
        assert body["verdict"]["label"] == expected_label
        assert body["verdict"]["severity"] == expected_severity
        severities[preset["id"]] = expected_severity
    assert severities == {
        "city_lfp": "healthy",
        "highway_nmc": "warning",
        "hot_fastcharge_suv": "danger",
    }


@pytest.mark.parametrize(
    "overrides",
    [
        {"vehicle_age_years": 0.4},
        {"vehicle_age_years": 10.1},
        {"odometer_km": 999},
        {"odometer_km": 200001},
        {"charge_cycles": 9},
        {"charge_cycles": 2001},
        {"avg_temp_c": 14},
        {"avg_temp_c": 46},
        {"dc_fast_charge_pct": -1},
        {"dc_fast_charge_pct": 101},
        {"factory_rated_range_km": 199},
        {"factory_rated_range_km": 701},
        {"ac_usage_pct": -1},
        {"ac_usage_pct": 101},
        {"battery_chemistry": "LTO"},
        {"driving_style": "track"},
    ],
)
def test_out_of_bounds_and_invalid_enums(client, overrides):
    response = client.post("/predict", json=payload(**overrides))
    assert response.status_code == 422
    assert response.json()["detail"]


@pytest.mark.parametrize("token", ["NaN", "Infinity", "-Infinity"])
def test_non_finite_values_rejected_and_server_stays_up(client, token):
    # httpx refuses to serialize non-finite floats, so send the JSON tokens raw.
    body = json.dumps(payload()).replace('"avg_temp_c": 24', f'"avg_temp_c": {token}')
    response = client.post(
        "/predict",
        content=body,
        headers={"Content-Type": "application/json"},
    )
    assert response.status_code == 422
    assert response.json()["detail"]
    assert client.get("/health").status_code == 200


def test_malformed_json(client):
    response = client.post(
        "/predict",
        content="{not-json",
        headers={"Content-Type": "application/json"},
    )
    assert response.status_code == 422
    assert response.json()["detail"]

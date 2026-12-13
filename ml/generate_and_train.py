import numpy as np
import pandas as pd
import joblib
from pathlib import Path
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score

SEED = 42
N = 5000
ROOT = Path(__file__).resolve().parent
DATA_PATH = ROOT / "data" / "synthetic_ev_data.csv"
ARTIFACT_DIR = ROOT / "artifacts"

# Strings stay in the CSV; integers are what the models see.
CHEMISTRY = {"LFP": 0, "NMC": 1}
DRIVING_STYLE = {"city": 0, "mixed": 1, "highway": 2}


def generate_data(rng):
    age = rng.uniform(0.5, 10.0, N)
    rated_range = rng.uniform(200, 700, N)
    annual_km = rng.uniform(5_000, 40_000, N)
    odometer = np.clip(age * annual_km, 1_000, 200_000)
    chemistry = rng.choice(["LFP", "NMC"], N, p=[0.5, 0.5])
    temp = rng.uniform(15, 45, N)
    dc_pct = rng.uniform(0, 100, N)
    driving_style = rng.choice(["city", "mixed", "highway"], N, p=[0.35, 0.45, 0.20])
    ac_pct = rng.uniform(0, 100, N)

    # Charge cycles follow distance and pack size, with listing-style uncertainty.
    cycles = np.clip(odometer / (rated_range * 0.55) * rng.uniform(0.8, 1.2, N), 10, 2000)

    chem = np.array([CHEMISTRY[c] for c in chemistry])
    style = np.array([DRIVING_STYLE[s] for s in driving_style])
    heat = np.maximum(temp - 25, 0)

    # Calendar aging: NMC loses more per year; heat accelerates both chemistries.
    calendar_loss = age * np.where(chem == 0, 0.65, 0.90) * (1 + 0.03 * heat)
    # Cycle aging: LFP tolerates deep cycling better than NMC.
    cycle_loss = cycles / 100 * np.where(chem == 0, 0.35, 0.60)
    # DC fast charging adds thermal/electrochemical stress on top of cycling.
    dc_loss = dc_pct / 100 * age * 0.65 * (1 + 0.015 * heat)
    soh = np.clip(100 - calendar_loss - cycle_loss - dc_loss + rng.normal(0, 0.8, N), 55, 99.8)

    # Real-world range: usable capacity, then driving/AC/heat efficiency losses.
    style_factor = np.choose(style, [1.02, 1.0, 0.88])
    ac_factor = 1 - 0.15 * ac_pct / 100
    heat_factor = 1 - 0.003 * heat
    real_range = np.clip(
        rated_range * soh / 100 * style_factor * ac_factor * heat_factor + rng.normal(0, 8, N),
        60,
        rated_range,
    )

    return pd.DataFrame({
        "vehicle_age_years": age,
        "odometer_km": odometer,
        "charge_cycles": cycles,
        "battery_chemistry": chemistry,
        "avg_temp_c": temp,
        "dc_fast_charge_pct": dc_pct,
        "factory_rated_range_km": rated_range,
        "driving_style": driving_style,
        "ac_usage_pct": ac_pct,
        "soh_pct": soh,
        "real_world_range_km": real_range,
    })


def train(df, target, features):
    # Encoded copies keep the CSV human-readable.
    X = df[features].copy()
    for col, mapping in (("battery_chemistry", CHEMISTRY), ("driving_style", DRIVING_STYLE)):
        if col in X:
            X[col] = X[col].map(mapping)

    X_train, X_test, y_train, y_test = train_test_split(
        X, df[target], test_size=0.2, random_state=SEED
    )
    model = RandomForestRegressor(
        n_estimators=75, max_depth=11, random_state=SEED, n_jobs=-1
    )
    model.fit(X_train, y_train)
    pred = model.predict(X_test)

    mae = mean_absolute_error(y_test, pred)
    r2 = r2_score(y_test, pred)
    print(f"{target}: MAE={mae:.3f}  R2={r2:.4f}")
    assert r2 > 0.90, f"{target} R2 below target"

    return {"model": model, "features": features, "importances": dict(zip(features, model.feature_importances_))}


def main():
    rng = np.random.default_rng(SEED)
    df = generate_data(rng)
    assert len(df) == N and df["battery_chemistry"].isin(CHEMISTRY).all()
    assert df["driving_style"].isin(DRIVING_STYLE).all()
    assert df["soh_pct"].between(55, 99.8).all()

    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)
    df.to_csv(DATA_PATH, index=False)
    print(f"Wrote {len(df)} rows to {DATA_PATH}")

    soh_features = [
        "vehicle_age_years",
        "odometer_km",
        "charge_cycles",
        "battery_chemistry",
        "avg_temp_c",
        "dc_fast_charge_pct",
    ]
    range_features = [
        "soh_pct",
        "factory_rated_range_km",
        "driving_style",
        "ac_usage_pct",
        "avg_temp_c",
    ]

    joblib.dump(train(df, "soh_pct", soh_features), ARTIFACT_DIR / "soh_model.joblib")
    joblib.dump(train(df, "real_world_range_km", range_features), ARTIFACT_DIR / "range_model.joblib")
    for path in ARTIFACT_DIR.glob("*.joblib"):
        # Keep artifacts under GitHub's hard 100 MB file limit.
        assert path.stat().st_size < 95 * 1024 * 1024, f"{path.name} too large for GitHub"
        print(f"{path.name}: {path.stat().st_size / 1024 / 1024:.2f} MB")
    print(f"Saved artifacts to {ARTIFACT_DIR}")


if __name__ == "__main__":
    main()

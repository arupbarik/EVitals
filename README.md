# EVitals — Used EV Battery Health & Real-World Range Estimator

> **Know the battery before you buy the car.** A fast, explainable, stateless pre-purchase calculator that turns used-EV listing inputs into a trustworthy State of Health, realistic range, and a plain-English buyer verdict.

**Built for:** Doomsnight 2026 · GDG on Campus, NSEC · Tier 2 Problem Statement #04

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.168-009688?logo=fastapi&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.10-F7931E?logo=scikitlearn&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)

---

## Table of Contents

- [Overview & Problem Statement](#overview--problem-statement)
- [Key Features & Buyer Benefits](#key-features--buyer-benefits)
- [Screenshots Gallery](#screenshots-gallery)
- [Tech Stack & Why It Was Chosen](#tech-stack--why-it-was-chosen)
- [Project Structure & Module Index](#project-structure--module-index)
- [ML Model Architecture & Evaluation Metrics](#ml-model-architecture--evaluation-metrics)
- [Installation & Usage](#installation--usage)
- [API Reference](#api-reference)
- [Hackathon Submission Links](#hackathon-submission-links)

---

## Overview & Problem Statement

A used EV's dashboard range estimate (the "Guess-O-Meter") is a guess about *today*, not a statement about the battery's remaining life. Odometer readings alone are just as misleading: a low-mileage car parked for years in a hot climate, or a high-mileage fleet car charged almost exclusively on DC fast chargers, can have very different battery health than the number suggests.

Battery degradation depends on age, charge cycles, chemistry (**LFP** vs. **NMC**), ambient heat, and fast-charging habits. Since a replacement pack can represent **35–45% of a used EV's value**, buyers are effectively making a high-stakes financial decision with almost no reliable evidence.

**EVitals solves this** with a stateless, explainable calculator. Enter the listing's vehicle history and your driving conditions, and the app returns:

1. **Battery State of Health (SoH %)** — remaining usable capacity.
2. **Real-world single-charge range (km)** — adjusted for driving style and AC load.
3. **Degradation drivers + buyer verdict** — what hurt the battery and whether to buy, negotiate, or walk away.

---

## Key Features & Buyer Benefits

| Feature | Buyer benefit |
| :--- | :--- |
| **Two-stage cascaded ML inference** | Model A predicts `soh_pct`; that output feeds Model B to predict `real_world_range_km`, mirroring how real capacity loss reduces usable range. |
| **Chemistry-aware degradation** | Separate LFP/NMC behavior captures why NMC packs are more sensitive to heat and cycling, while LFP is more cycle-tolerant. |
| **Real-world range adjustment** | City / mixed / highway efficiency factors plus AC usage and ambient heat turn brochure range into a realistic single-charge number. |
| **Explainable top-3 degradation drivers** | Ranked factors with `High`, `Moderate`, or `Low` impact pills and plain-English explanations — no black-box number. |
| **Actionable buyer verdicts** | `Healthy Buy`, `Fair — Negotiate Price`, or `High Degradation Risk`, color-coded and paired with a recommendation. |
| **Three one-click demo presets** | A healthy city LFP car, a highway fleet NMC car, and a hot-climate heavily fast-charged SUV demonstrate the full verdict range instantly. |
| **Stateless by design** | No accounts, database, or saved history — every request is self-contained and deterministic. |

---

## Screenshots Gallery

### 1. Well-Maintained City LFP — Healthy Buy

![EVitals dashboard showing a Well-Maintained City LFP preset with 96.6% State of Health, Healthy Buy verdict, and low-impact drivers](./frontend/img/Screenshot%20From%202026-12-13%2010-02-23.png)

*Low-mileage city commuter with LFP chemistry: 96.6% SoH, 389 km predicted real-world range, 7.4% total range loss, and an emerald "Healthy Buy" verdict.*

### 2. Highway Fleet NMC — Fair, Negotiate Price

![EVitals dashboard showing a Highway Fleet NMC preset with 83.1% State of Health, Fair — Negotiate Price verdict, and high-impact charge cycle drivers](./frontend/img/Screenshot%20From%202026-12-13%2010-02-55.png)

*High-mileage fleet car with NMC chemistry: 83.1% SoH, 346 km predicted real-world range, 33.5% total range loss, and an amber "Fair — Negotiate Price" verdict.*

### 3. Hot-Climate Heavy Fast-Charged SUV — High Degradation Risk

![EVitals dashboard showing a Hot-Climate Heavy Fast-Charged SUV preset with 73.1% State of Health, High Degradation Risk verdict, and high-impact heat and DC fast-charging drivers](./frontend/img/Screenshot%20From%202026-12-13%2010-03-07.png)

*Large SUV in a hot climate with heavy DC fast charging: 73.1% SoH, 345 km predicted real-world range, 31.1% total range loss, and a rose "High Degradation Risk" verdict.*

---

## Tech Stack & Why It Was Chosen

| Layer | Technology | Why it was chosen |
| :--- | :--- | :--- |
| **ML** | Python, NumPy, pandas, scikit-learn, joblib | Physics-grounded synthetic data and two `RandomForestRegressor` models train offline in seconds. `joblib` bundles the estimator, ordered feature list, and importances into portable artifacts. |
| **Backend** | FastAPI, Pydantic v2, Uvicorn | Typed request/response contracts with automatic validation and Swagger docs. Stateless JSON endpoints are simple, fast, and need no database. |
| **Frontend** | React, Vite, Tailwind CSS | Component-driven dashboard with instant HMR and a tiny production bundle. Tailwind keeps the dark automotive-diagnostics theme consistent without extra CSS or charting libraries. |

**Design principles:** offline training / online inference, a stateless backend, two-stage cascaded inference, and path-safe artifact loading via `pathlib.Path(__file__).resolve()`.

---

## Project Structure & Module Index

```text
EVitals/
├── README.md                          # This document
├── AGENTS.md                          # Engineering guardrails for contributors/agents
├── .gitignore                         # Ignores .venv, node_modules, caches, dist, .env
├── docs/
│   ├── PRD.md                         # Product scope and MVP requirements
│   ├── architecture.md                # System design, data flow, folder layout
│   ├── api_architecture.md            # REST contracts, bounds, verdict/driver rules
│   ├── design.md                      # UI/UX layout, theme, component specs
│   ├── implementation_plan.md         # Phase-by-phase execution roadmap
│   └── rules.md                       # Tech-stack and workflow constraints
├── ml/
│   ├── data/
│   │   └── synthetic_ev_data.csv      # 5,000-row physics-grounded dataset
│   ├── artifacts/
│   │   ├── soh_model.joblib           # Model A: estimator + features + importances
│   │   └── range_model.joblib         # Model B: estimator + features + importances
│   ├── generate_and_train.py          # Deterministic generator, trainer, evaluator
│   └── requirements.txt               # numpy, pandas, scikit-learn, joblib
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI app, lifespan loader, CORS, routes
│   │   ├── schemas.py                 # Pydantic v2 request/response contracts
│   │   ├── predictor.py               # Artifact loading, 2-stage inference, drivers, verdicts
│   │   └── presets.py                 # 3 demo vehicle profiles
│   └── requirements.txt               # fastapi, uvicorn, pydantic, numpy, pandas, scikit-learn, joblib
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.example                   # VITE_API_BASE_URL=http://localhost:8000
    ├── img/                           # Dashboard screenshots used by this README
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── api/client.js
        └── components/
            ├── Header.jsx
            ├── PresetBar.jsx
            ├── InputPanel.jsx
            ├── SohGauge.jsx
            ├── BuyerVerdictCard.jsx
            ├── RangeComparisonBar.jsx
            └── DegradationDrivers.jsx
```

| File / Folder | Responsibility |
| :--- | :--- |
| `ml/generate_and_train.py` | Seeded (`SEED=42`) synthetic data generation, RF training, MAE/R² evaluation, artifact export, and a <100 MB size guard. |
| `ml/data/synthetic_ev_data.csv` | Reproducible 5,000-row dataset with raw string categories alongside encoded ML targets. |
| `ml/artifacts/soh_model.joblib` | Bundled Model A: `{"model", "features", "importances"}`. |
| `ml/artifacts/range_model.joblib` | Bundled Model B: `{"model", "features", "importances"}`. |
| `backend/app/main.py` | FastAPI instance, CORS, startup lifespan, and `/health`, `/presets`, `/predict`. |
| `backend/app/schemas.py` | `PredictionRequest`, `PredictionResponse`, `Verdict`, `DegradationDriver`, `PresetItem`, `PresetsResponse`, `HealthResponse` with strict bounds. |
| `backend/app/predictor.py` | Resolves artifacts dynamically, auto-trains if missing, runs the cascade in stored feature order, clamps/rounds outputs, ranks drivers, and assigns verdicts. |
| `backend/app/presets.py` | The three demo profiles: `city_lfp`, `highway_nmc`, `hot_fastcharge_suv`. |
| `frontend/src/App.jsx` | Dashboard state owner: initial load, preset selection, form submission, loading/error states, and 2-column layout. |
| `frontend/src/api/client.js` | `fetch` wrappers for `/health`, `/presets`, `/predict` with readable error handling. |
| `frontend/src/components/Header.jsx` | Title, subtitle, and live API status pill. |
| `frontend/src/components/PresetBar.jsx` | Three one-click preset cards. |
| `frontend/src/components/InputPanel.jsx` | Sliders, numeric badges, chemistry/style toggles, auto-estimate cycles helper, submit CTA. |
| `frontend/src/components/SohGauge.jsx` | Custom SVG arc gauge with healthy/warning/danger colors. |
| `frontend/src/components/BuyerVerdictCard.jsx` | Severity-styled verdict badge, icon, and recommendation. |
| `frontend/src/components/RangeComparisonBar.jsx` | Factory vs. degraded vs. real-world range bars and total loss badge. |
| `frontend/src/components/DegradationDrivers.jsx` | Ranked top-3 drivers with impact pills and explanations. |

---

## ML Model Architecture & Evaluation Metrics

Both models are `RandomForestRegressor(n_estimators=75, max_depth=11, random_state=42)` trained on 5,000 physics-grounded synthetic records with an 80/20 held-out split. Artifacts stay well under GitHub's file limit (~17 MB each).

### Model A — State of Health (`soh_model.joblib`)

- **Target:** `soh_pct`
- **Features:** `vehicle_age_years`, `odometer_km`, `charge_cycles`, `battery_chemistry` (`LFP=0`, `NMC=1`), `avg_temp_c`, `dc_fast_charge_pct`
- **Held-out performance:** **MAE = 0.753%**, **R² = 0.9693**

### Model B — Real-World Range (`range_model.joblib`)

- **Target:** `real_world_range_km`
- **Features:** `soh_pct` (Model A output), `factory_rated_range_km`, `driving_style` (`city=0`, `mixed=1`, `highway=2`), `ac_usage_pct`, `avg_temp_c`
- **Held-out performance:** **MAE = 9.05 km**, **R² = 0.9917**

### Physics-Grounded Degradation Factors

The synthetic generator models degradation as the sum of:

- **Calendar aging** — grows with vehicle age, faster for NMC than LFP, and accelerated by ambient heat above 25°C.
- **Cycle aging** — grows with charge cycles, with NMC losing capacity faster per cycle than LFP.
- **DC fast-charging stress** — scales with the fast-charging share, age, and heat.
- **Real-world range losses** — applied to usable range via city/mixed/highway efficiency, AC load, and high ambient temperature.

At inference the backend clamps SoH to `[55.0, 99.8]`, clamps real-world range to `[60.0, rated_range_km]`, and rounds outputs to one decimal place.

---

## Installation & Usage

### 1. Clone the repository

```bash
git clone https://github.com/arupbarik/EVitals.git
cd EVitals
```

### 2. Backend setup (port 8000)

```bash
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt

# Optional: regenerate data and artifacts
python ml/generate_and_train.py

uvicorn backend.app.main:app --reload --port 8000
```

- Swagger UI: <http://localhost:8000/docs>
- ReDoc: <http://localhost:8000/redoc>

**Artifact fallback:** if either `.joblib` file is missing at startup, `EVPredictor` automatically runs `ml/generate_and_train.py` before loading. The committed artifacts are ~17 MB each, so a normal clone starts immediately.

### 3. Frontend setup (port 5173)

```bash
cd frontend
npm install
cp .env.example .env               # Windows: copy .env.example .env
npm run dev
```

`.env` should contain:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Open <http://localhost:5173>.

### 4. Using the dashboard

1. On first load, EVitals fetches `/health` and `/presets`, selects **Well-Maintained City LFP**, and runs an initial prediction.
2. Click any of the three preset cards to instantly swap inputs and refresh every visual.
3. Adjust sliders (age, odometer, cycles, temperature, DC share, rated range, AC) and segmented toggles (`LFP/NMC`, `City/Mixed/Highway`).
4. Use **Auto-estimate** on charge cycles to derive a value from odometer and rated range.
5. Press **Estimate Battery Health & Range** to update the gauge, verdict, range comparison, and degradation drivers.
6. If the API is unreachable, an inline banner shows the error with a **Retry** button.

---

## API Reference

Base URL: `http://localhost:8000` · Content-Type: `application/json` · No authentication.

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/health` | Server availability and whether both artifacts are loaded. |
| `GET` | `/presets` | Returns the three demo vehicle profiles. |
| `POST` | `/predict` | Runs two-stage inference, driver ranking, and verdict logic. |

### `GET /health`

```bash
curl http://localhost:8000/health
```

```json
{
  "status": "ok",
  "models_loaded": true,
  "version": "1.0.0"
}
```

### `GET /presets`

```bash
curl http://localhost:8000/presets
```

```json
{
  "presets": [
    {
      "id": "city_lfp",
      "name": "Well-Maintained City LFP",
      "description": "Low mileage city commuter with LFP chemistry and gentle charging habits.",
      "request": {
        "vehicle_age_years": 3.0,
        "odometer_km": 28000,
        "charge_cycles": 180,
        "battery_chemistry": "LFP",
        "avg_temp_c": 24,
        "dc_fast_charge_pct": 5,
        "factory_rated_range_km": 420,
        "driving_style": "city",
        "ac_usage_pct": 35
      }
    }
  ]
}
```

### `POST /predict`

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "vehicle_age_years": 6.5,
    "odometer_km": 170000,
    "charge_cycles": 1400,
    "battery_chemistry": "NMC",
    "avg_temp_c": 38,
    "dc_fast_charge_pct": 60,
    "factory_rated_range_km": 520,
    "driving_style": "highway",
    "ac_usage_pct": 70
  }'
```

```json
{
  "predicted_soh_pct": 83.1,
  "predicted_real_world_range_km": 345.8,
  "degraded_rated_range_km": 432.1,
  "total_range_loss_pct": 33.5,
  "degradation_drivers": [
    {
      "factor": "Charge Cycles",
      "impact": "High",
      "explanation": "1400 charge cycles add cumulative electrode wear."
    },
    {
      "factor": "Calendar Age",
      "impact": "High",
      "explanation": "6.5 years of calendar aging reduce usable capacity."
    },
    {
      "factor": "Ambient Heat",
      "impact": "High",
      "explanation": "38°C ambient heat accelerates calendar degradation."
    }
  ],
  "verdict": {
    "label": "Fair — Negotiate Price",
    "severity": "warning",
    "summary": "Moderate degradation; use the estimated range loss to negotiate the asking price."
  }
}
```

**Status codes:** `200` success · `422` validation failure (out-of-bounds input) · `503` models not loaded.

---

## Hackathon Submission Links

- **Demo Video:** _TBD — 2–3 minute walkthrough (problem → Swagger → React dashboard across all 3 presets + manual sliders)._
- **Presentation Deck:** _TBD — Doomsnight official template covering problem, architecture, ML metrics, and live UI._

> Prepared for **Doomsnight 2026 · GDG on Campus, NSEC · Tier 2 Problem Statement #04**. Submission deadline: **18 December 2026, 7:00 PM IST**.

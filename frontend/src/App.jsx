import { useEffect, useState } from "react";
import { fetchHealth, fetchPresets, predictEvHealth } from "./api/client";
import Header from "./components/Header";
import PresetBar from "./components/PresetBar";
import InputPanel from "./components/InputPanel";
import SohGauge from "./components/SohGauge";
import BuyerVerdictCard from "./components/BuyerVerdictCard";
import RangeComparisonBar from "./components/RangeComparisonBar";
import DegradationDrivers from "./components/DegradationDrivers";

const DEFAULT_FORM = {
  vehicle_age_years: 3.0,
  odometer_km: 28000,
  charge_cycles: 180,
  battery_chemistry: "LFP",
  avg_temp_c: 24,
  dc_fast_charge_pct: 5,
  factory_rated_range_km: 420,
  driving_style: "city",
  ac_usage_pct: 35,
};

export default function App() {
  const [health, setHealth] = useState(null);
  const [presets, setPresets] = useState([]);
  const [activePresetId, setActivePresetId] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [prediction, setPrediction] = useState(null);
  const [lastRequest, setLastRequest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const runPrediction = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const result = await predictEvHealth(payload);
      setPrediction(result);
      setLastRequest(payload);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadInitial = async () => {
    setError(null);
    try {
      const [healthData, presetsData] = await Promise.all([fetchHealth(), fetchPresets()]);
      setHealth(healthData);
      const list = presetsData.presets || [];
      setPresets(list);
      if (list.length > 0) {
        setActivePresetId(list[0].id);
        setForm(list[0].request);
        await runPrediction(list[0].request);
      }
    } catch (err) {
      setHealth({ status: "offline", models_loaded: false });
      setError(err.message);
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  const handleFieldChange = (field, value) => {
    setActivePresetId(null);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectPreset = (preset) => {
    setActivePresetId(preset.id);
    setForm(preset.request);
    runPrediction(preset.request);
  };

  const handleRetry = () => {
    if (presets.length > 0) {
      runPrediction(form);
    } else {
      loadInitial();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <Header health={health} />

        <PresetBar
          presets={presets}
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
          disabled={loading}
        />

        {error && (
          <div role="alert" className="flex items-center justify-between gap-4 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
            <span>{error}</span>
            <button
              type="button"
              onClick={handleRetry}
              className="px-3 py-1 rounded-md bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-medium shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <InputPanel
              form={form}
              onChange={handleFieldChange}
              onSubmit={() => runPrediction(form)}
              loading={loading}
            />
          </div>

          <section
            aria-label="Inspection Results"
            className={`lg:col-span-7 space-y-4 transition-opacity duration-200 ${loading ? "opacity-60" : "opacity-100"}`}
          >
            {prediction ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SohGauge sohPct={prediction.predicted_soh_pct} />
                  <BuyerVerdictCard verdict={prediction.verdict} />
                </div>
                <RangeComparisonBar
                  ratedRangeKm={lastRequest?.factory_rated_range_km ?? form.factory_rated_range_km}
                  degradedRatedRangeKm={prediction.degraded_rated_range_km}
                  realWorldRangeKm={prediction.predicted_real_world_range_km}
                  totalRangeLossPct={prediction.total_range_loss_pct}
                />
                <DegradationDrivers drivers={prediction.degradation_drivers} />
              </>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-sm text-slate-400">
                {loading ? "Analyzing battery health & range..." : "Select a preset or submit inputs to view inspection results."}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

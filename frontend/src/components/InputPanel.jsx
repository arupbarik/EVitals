function SliderField({ label, value, min, max, step, unit, onChange, action }) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
        <span className="text-slate-300 font-medium">{label}</span>
        <div className="flex items-center gap-2">
          {action}
          <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-400 font-mono whitespace-nowrap">
            {value} {unit}
          </span>
        </div>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-emerald-500 cursor-pointer"
      />
    </div>
  );
}

function SegmentedToggle({ label, options, value, onChange }) {
  return (
    <div className="space-y-1.5">
      <span className="block text-xs text-slate-300 font-medium">{label}</span>
      <div className="grid grid-flow-col auto-cols-fr gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            aria-pressed={value === opt.value}
            onClick={() => onChange(opt.value)}
            className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
              value === opt.value
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function InputPanel({ form, onChange, onSubmit, loading }) {
  const autoEstimateCycles = () => {
    const est = Math.round(form.odometer_km / (form.factory_rated_range_km * 0.55));
    const clamped = Math.min(2000, Math.max(10, est));
    onChange("charge_cycles", Math.round(clamped / 10) * 10);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!loading) onSubmit();
      }}
      className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6"
    >
      <div className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          1. Vehicle &amp; Battery History
        </h2>
        <SliderField label="Vehicle Age" value={form.vehicle_age_years} min={0.5} max={10} step={0.5} unit="yrs"
          onChange={(v) => onChange("vehicle_age_years", v)} />
        <SliderField label="Odometer Reading" value={form.odometer_km} min={1000} max={200000} step={1000} unit="km"
          onChange={(v) => onChange("odometer_km", v)} />
        <SliderField label="Estimated Charge Cycles" value={form.charge_cycles} min={10} max={2000} step={10} unit="cycles"
          onChange={(v) => onChange("charge_cycles", v)}
          action={
            <button type="button" onClick={autoEstimateCycles}
              className="text-[11px] text-emerald-400 hover:text-emerald-300 underline">
              Auto-estimate
            </button>
          }
        />
        <SegmentedToggle label="Battery Chemistry" value={form.battery_chemistry}
          options={[{ value: "LFP", label: "LFP" }, { value: "NMC", label: "NMC" }]}
          onChange={(v) => onChange("battery_chemistry", v)} />
        <SliderField label="Average Ambient Temperature" value={form.avg_temp_c} min={15} max={45} step={1} unit="°C"
          onChange={(v) => onChange("avg_temp_c", v)} />
        <SliderField label="DC Fast-Charging Share" value={form.dc_fast_charge_pct} min={0} max={100} step={5} unit="%"
          onChange={(v) => onChange("dc_fast_charge_pct", v)} />
      </div>

      <div className="space-y-4 pt-4 border-t border-slate-800">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          2. Your Driving Conditions
        </h2>
        <SliderField label="Factory-Rated Range" value={form.factory_rated_range_km} min={200} max={700} step={10} unit="km"
          onChange={(v) => onChange("factory_rated_range_km", v)} />
        <SegmentedToggle label="Primary Driving Style" value={form.driving_style}
          options={[
            { value: "city", label: "City" },
            { value: "mixed", label: "Mixed" },
            { value: "highway", label: "Highway" },
          ]}
          onChange={(v) => onChange("driving_style", v)} />
        <SliderField label="AC / Climate Control Usage" value={form.ac_usage_pct} min={0} max={100} step={5} unit="%"
          onChange={(v) => onChange("ac_usage_pct", v)} />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2"
      >
        {loading && (
          <span aria-hidden="true" className="h-4 w-4 rounded-full border-2 border-slate-950/30 border-t-slate-950 animate-spin" />
        )}
        {loading ? "Analyzing Battery..." : "Estimate Battery Health & Range"}
      </button>
    </form>
  );
}

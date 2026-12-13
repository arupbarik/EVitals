export default function PresetBar({ presets, activePresetId, onSelectPreset, disabled }) {
  if (!presets.length) return null;

  return (
    <section aria-label="Demo Presets" className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {presets.map((preset) => {
        const active = preset.id === activePresetId;
        return (
          <button
            key={preset.id}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onSelectPreset(preset)}
            className={`text-left p-4 rounded-xl border transition-colors ${
              active
                ? "bg-slate-800/90 border-emerald-500/70"
                : "bg-slate-900 border-slate-800 hover:border-slate-700"
            } disabled:opacity-60`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-100">{preset.name}</span>
              <span className="text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-cyan-400">
                {preset.request.battery_chemistry}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400 line-clamp-2">{preset.description}</p>
          </button>
        );
      })}
    </section>
  );
}

const PILL_STYLES = {
  High: "bg-rose-500/10 text-rose-400 border-rose-500/30",
  Moderate: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  Low: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
};

export default function DegradationDrivers({ drivers }) {
  if (!drivers?.length) return null;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Top Degradation Drivers
      </h2>

      <div className="divide-y divide-slate-800">
        {drivers.map((driver) => (
          <div key={driver.factor} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="text-sm font-medium text-slate-100">{driver.factor}</div>
              <p className="text-xs text-slate-400">{driver.explanation}</p>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full border text-[11px] font-medium w-fit shrink-0 ${
                PILL_STYLES[driver.impact] || PILL_STYLES.Low
              }`}
            >
              {driver.impact} Impact
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

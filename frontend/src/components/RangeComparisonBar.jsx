function RangeRow({ label, km, maxKm, barClass, valueClass }) {
  const pct = maxKm > 0 ? Math.min(100, Math.max(4, (km / maxKm) * 100)) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-300 font-medium">{label}</span>
        <span className={`font-mono font-semibold ${valueClass}`}>{Math.round(km)} km</span>
      </div>
      <div className="h-3 w-full rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
        <div
          style={{ width: `${pct}%` }}
          className={`h-full rounded-full transition-all duration-500 ease-out ${barClass}`}
        />
      </div>
    </div>
  );
}

export default function RangeComparisonBar({
  ratedRangeKm,
  degradedRatedRangeKm,
  realWorldRangeKm,
  totalRangeLossPct,
}) {
  const loss = Number(totalRangeLossPct || 0);
  const lossBadge =
    loss >= 30
      ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
      : loss >= 15
        ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
        : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Single-Charge Range Comparison
        </h2>
        <span className={`px-2.5 py-0.5 rounded-full border text-xs font-mono font-medium ${lossBadge}`}>
          Total Range Loss: -{loss.toFixed(1)}%
        </span>
      </div>

      <div className="space-y-3.5">
        <RangeRow
          label="Factory-Rated Range"
          km={ratedRangeKm}
          maxKm={ratedRangeKm}
          barClass="bg-slate-600"
          valueClass="text-slate-300"
        />
        <RangeRow
          label="Degraded Theoretical Range"
          km={degradedRatedRangeKm}
          maxKm={ratedRangeKm}
          barClass="bg-cyan-400"
          valueClass="text-cyan-400"
        />
        <RangeRow
          label="Predicted Real-World Range"
          km={realWorldRangeKm}
          maxKm={ratedRangeKm}
          barClass="bg-emerald-400"
          valueClass="text-emerald-400"
        />
      </div>
    </div>
  );
}

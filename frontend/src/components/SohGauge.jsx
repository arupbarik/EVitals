const RADIUS = 90;
const ARC_LENGTH = Math.PI * RADIUS;

export default function SohGauge({ sohPct }) {
  const pct = Math.min(100, Math.max(0, Number(sohPct) || 0));
  const dashOffset = ARC_LENGTH * (1 - pct / 100);

  const tier =
    pct >= 88
      ? { stroke: "#34d399", badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30", label: "Healthy" }
      : pct >= 80
        ? { stroke: "#fbbf24", badge: "bg-amber-500/10 text-amber-400 border-amber-500/30", label: "Moderate Wear" }
        : { stroke: "#fb7185", badge: "bg-rose-500/10 text-rose-400 border-rose-500/30", label: "High Degradation" };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Battery State of Health
        </h2>
        <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${tier.badge}`}>
          {tier.label}
        </span>
      </div>

      <div className="flex flex-col items-center pt-3">
        <svg viewBox="0 0 220 125" className="w-full max-w-[240px]" role="img" aria-label={`State of Health ${pct.toFixed(1)}%`}>
          <path
            d="M 20 110 A 90 90 0 0 1 200 110"
            fill="none"
            stroke="#1e293b"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M 20 110 A 90 90 0 0 1 200 110"
            fill="none"
            stroke={tier.stroke}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={ARC_LENGTH}
            strokeDashoffset={dashOffset}
            className="transition-all duration-500 ease-out"
          />
          <text x="110" y="92" textAnchor="middle" className="fill-slate-100 text-3xl font-bold font-mono">
            {pct.toFixed(1)}%
          </text>
          <text x="110" y="112" textAnchor="middle" className="fill-slate-400 text-[11px]">
            Usable Capacity
          </text>
        </svg>
      </div>
    </div>
  );
}

export default function Header({ health }) {
  const checking = health === null;
  const online = health?.status === "ok" && health?.models_loaded;
  const degraded = health?.status === "ok" && !health?.models_loaded;

  const badgeClass = checking
    ? "bg-slate-500/10 text-slate-400 border-slate-700"
    : online
      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
      : degraded
        ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
        : "bg-rose-500/10 text-rose-400 border-rose-500/30";

  const dotClass = checking
    ? "bg-slate-400 animate-pulse"
    : online
      ? "bg-emerald-400"
      : degraded
        ? "bg-amber-400"
        : "bg-rose-400";

  const label = checking ? "Checking API..." : online ? "API Online" : degraded ? "Models Unloaded" : "API Offline";

  return (
    <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-800">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">
          EVitals <span className="text-emerald-400">Inspector</span>
        </h1>
        <p className="text-sm text-slate-400">
          Pre-purchase EV battery State of Health &amp; real-world range estimator
        </p>
      </div>
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium w-fit ${badgeClass}`}>
        <span className={`h-2 w-2 rounded-full ${dotClass}`} />
        <span>{label}</span>
      </div>
    </header>
  );
}

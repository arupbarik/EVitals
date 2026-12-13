const STYLES = {
  healthy: {
    card: "bg-emerald-500/5 border-emerald-500/30",
    badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    icon: "text-emerald-400",
    path: "M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  warning: {
    card: "bg-amber-500/5 border-amber-500/30",
    badge: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    icon: "text-amber-400",
    path: "M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z",
  },
  danger: {
    card: "bg-rose-500/5 border-rose-500/30",
    badge: "bg-rose-500/10 text-rose-400 border-rose-500/30",
    icon: "text-rose-400",
    path: "M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z",
  },
};

export default function BuyerVerdictCard({ verdict }) {
  if (!verdict) return null;
  const style = STYLES[verdict.severity] || STYLES.warning;
  const title = verdict.label || verdict.status;

  return (
    <div className={`border rounded-xl p-5 flex flex-col justify-between gap-4 ${style.card}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Buyer Verdict
          </h2>
          <span className={`mt-2 inline-flex items-center px-3 py-1 rounded-full border text-sm font-semibold ${style.badge}`}>
            {title}
          </span>
        </div>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={`w-7 h-7 shrink-0 ${style.icon}`}>
          <path strokeLinecap="round" strokeLinejoin="round" d={style.path} />
        </svg>
      </div>

      <p className="text-sm text-slate-300 leading-relaxed">{verdict.summary}</p>
    </div>
  );
}

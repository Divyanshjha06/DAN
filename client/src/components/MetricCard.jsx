export default function MetricCard({ label, value, detail, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-200",
    green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200",
    rose: "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-200"
  };
  return (
    <div className="panel">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <div className={`mt-4 inline-flex rounded-lg px-3 py-1 text-2xl font-black ${tones[tone]}`}>{value}</div>
      <p className="mt-3 text-sm text-slate-500">{detail}</p>
    </div>
  );
}

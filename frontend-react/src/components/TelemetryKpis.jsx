import { Activity, AlertTriangle, CheckCircle2, Gauge } from 'lucide-react';

export default function TelemetryKpis({ tickets = [], loading = false }) {
  const active = tickets.filter((t) => t.status !== 'RESOLVED');
  const resolved = tickets.filter((t) => t.status === 'RESOLVED');
  const criticalWatch = active.filter((t) => (t.breachProbability || 0) >= 0.7);
  const meanRisk =
    active.length > 0
      ? (active.reduce((acc, t) => acc + (t.breachProbability || 0), 0) / active.length) * 100
      : 0;
  const resolutionRate =
    tickets.length > 0 ? Math.round((resolved.length / tickets.length) * 100) : 0;

  const cards = [
    {
      label: 'Active Incidents',
      value: active.length,
      sub: `${tickets.length} total logged`,
      icon: Activity,
      accent: 'text-indigo-400',
      pill: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300',
    },
    {
      label: 'Critical SLA Watchlist',
      value: criticalWatch.length,
      sub: 'Breach risk >= 70%',
      icon: AlertTriangle,
      accent: criticalWatch.length > 0 ? 'text-red-400' : 'text-emerald-400',
      pill:
        criticalWatch.length > 0
          ? 'bg-red-500/10 border-red-500/20 text-red-300'
          : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300',
    },
    {
      label: 'Mean Breach Probability',
      value: `${meanRisk.toFixed(1)}%`,
      sub: 'Random Forest v1.6',
      icon: Gauge,
      accent: meanRisk >= 70 ? 'text-red-400' : meanRisk >= 40 ? 'text-amber-400' : 'text-emerald-400',
      pill: 'bg-amber-500/10 border-amber-500/20 text-amber-300',
    },
    {
      label: 'Resolved / SLA Closed',
      value: resolved.length,
      sub: `${resolutionRate}% closure rate`,
      icon: CheckCircle2,
      accent: 'text-emerald-400',
      pill: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="hairline-border rounded-xl bg-[#0F1623] p-4 transition-colors hover:bg-[#131C2D]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{card.label}</span>
              <div className={`rounded-md border p-1.5 ${card.pill}`}>
                <Icon className="h-3.5 w-3.5" />
              </div>
            </div>
            {loading ? (
              <div className="mt-3 h-7 w-20 animate-pulse rounded bg-slate-800/80" />
            ) : (
              <div className="mt-2.5 flex items-baseline justify-between">
                <span className={`font-mono text-2xl font-semibold tracking-tight tabular-nums ${card.accent}`}>
                  {card.value}
                </span>
                <span className="font-mono text-[11px] text-slate-500">{card.sub}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

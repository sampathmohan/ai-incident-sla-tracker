import { Activity, BarChart3, Cpu, Layers, ShieldCheck } from 'lucide-react';
import { useOperations } from '../context/OperationsContext';
import { parseAssignedEngineer } from '../utils/formatters';

function SvgDonut({ segments, centerValue, centerLabel }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  let offset = 0;

  return (
    <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="transparent"
          stroke="rgba(148, 163, 184, 0.12)"
          strokeWidth="14"
        />
        {total > 0 &&
          segments.map((seg) => {
            if (seg.value === 0) return null;
            const len = (seg.value / total) * circumference;
            const dashArray = `${len} ${circumference - len}`;
            const dashOffset = -offset;
            offset += len;
            return (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke={seg.stroke}
                strokeWidth="14"
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
              />
            );
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-xl font-semibold text-slate-100">{centerValue}</span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
          {centerLabel}
        </span>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const { tickets, loading } = useOperations();
  const total = tickets.length;

  const categoryCounts = [
    {
      label: 'DATABASE',
      value: tickets.filter((t) => (t.category || 'GENERAL').toUpperCase() === 'DATABASE').length,
      stroke: '#F59E0B',
      dot: 'bg-amber-500',
    },
    {
      label: 'NETWORK',
      value: tickets.filter((t) => (t.category || 'GENERAL').toUpperCase() === 'NETWORK').length,
      stroke: '#6366F1',
      dot: 'bg-indigo-500',
    },
    {
      label: 'GENERAL',
      value: tickets.filter((t) => (t.category || 'GENERAL').toUpperCase() === 'GENERAL').length,
      stroke: '#64748B',
      dot: 'bg-slate-500',
    },
  ];

  const riskBuckets = [
    {
      label: 'Critical (≥ 70%)',
      value: tickets.filter((t) => (t.breachProbability || 0) >= 0.7).length,
      stroke: '#EF4444',
      bar: 'bg-red-500',
      text: 'text-red-400',
    },
    {
      label: 'Moderate (40–69%)',
      value: tickets.filter(
        (t) => (t.breachProbability || 0) >= 0.4 && (t.breachProbability || 0) < 0.7
      ).length,
      stroke: '#F59E0B',
      bar: 'bg-amber-500',
      text: 'text-amber-400',
    },
    {
      label: 'Low (< 40%)',
      value: tickets.filter((t) => (t.breachProbability || 0) < 0.4).length,
      stroke: '#10B981',
      bar: 'bg-emerald-500',
      text: 'text-emerald-400',
    },
  ];

  const tier2Count = tickets.filter(
    (t) => parseAssignedEngineer(t.assignedEngineerName).tier === 'TIER_2'
  ).length;
  const tier1Count = Math.max(0, total - tier2Count);

  const resolvedCount = tickets.filter((t) => t.status === 'RESOLVED').length;
  const openCount = Math.max(0, total - resolvedCount);
  const compliancePct = total > 0 ? Math.round((resolvedCount / total) * 100) : 0;

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-56 animate-pulse rounded-xl bg-slate-800/60" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Category Breakdown */}
        <section className="hairline-border rounded-xl bg-[#0F1623] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-indigo-400" />
              <h2 className="text-sm font-semibold text-slate-100">Category Breakdown</h2>
            </div>
            <span className="font-mono text-[11px] text-slate-500">NLP Classification</span>
          </div>

          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <SvgDonut segments={categoryCounts} centerValue={total} centerLabel="Tickets" />
            <div className="w-full flex-1 space-y-3">
              {categoryCounts.map((item) => {
                const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                        <span className="font-mono text-slate-200">{item.label}</span>
                      </div>
                      <span className="font-mono text-slate-400">
                        {item.value} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${item.dot}`}
                        style={{ width: `${total > 0 ? Math.max(pct, item.value ? 5 : 0) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Breach Risk Distribution */}
        <section className="hairline-border rounded-xl bg-[#0F1623] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-indigo-400" />
              <h2 className="text-sm font-semibold text-slate-100">Breach Risk Distribution</h2>
            </div>
            <span className="font-mono text-[11px] text-slate-500">Random Forest v1.6</span>
          </div>

          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <SvgDonut
              segments={riskBuckets}
              centerValue={riskBuckets[0].value}
              centerLabel="Critical"
            />
            <div className="w-full flex-1 space-y-3">
              {riskBuckets.map((bucket) => {
                const pct = total > 0 ? Math.round((bucket.value / total) * 100) : 0;
                return (
                  <div key={bucket.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200">{bucket.label}</span>
                      <span className={`font-mono ${bucket.text}`}>
                        {bucket.value} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${bucket.bar}`}
                        style={{ width: `${total > 0 ? Math.max(pct, bucket.value ? 5 : 0) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Tier 1 vs Tier 2 Escalation Split */}
        <section className="hairline-border rounded-xl bg-[#0F1623] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                Tier 1 vs. Tier 2 Escalation Split
              </h2>
            </div>
            <span className="font-mono text-[11px] text-slate-500">Auto-Routing Policy</span>
          </div>

          <div className="space-y-4">
            <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="bg-indigo-500 transition-all duration-300"
                style={{ width: `${total > 0 ? (tier2Count / total) * 100 : 50}%` }}
              />
              <div
                className="bg-slate-500 transition-all duration-300"
                style={{ width: `${total > 0 ? (tier1Count / total) * 100 : 50}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-indigo-500/20 bg-[#0B101B] p-3.5">
                <p className="font-mono text-[10px] uppercase text-indigo-300">Tier 2 Escalated</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-100">{tier2Count}</p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                  {total > 0 ? Math.round((tier2Count / total) * 100) : 0}% of total
                </p>
              </div>
              <div className="rounded-lg border border-slate-400/12 bg-[#0B101B] p-3.5">
                <p className="font-mono text-[10px] uppercase text-slate-400">Tier 1 Frontline</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-100">{tier1Count}</p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                  {total > 0 ? Math.round((tier1Count / total) * 100) : 0}% of total
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SLA Compliance Rate (OPEN vs RESOLVED) */}
        <section className="hairline-border rounded-xl bg-[#0F1623] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                SLA Closure &amp; Compliance Rate
              </h2>
            </div>
            <span className="font-mono text-[11px] text-slate-500">OPEN vs. RESOLVED</span>
          </div>

          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <SvgDonut
              segments={[
                { label: 'RESOLVED', value: resolvedCount, stroke: '#10B981' },
                { label: 'OPEN', value: openCount, stroke: '#334155' },
              ]}
              centerValue={`${compliancePct}%`}
              centerLabel="Resolved"
            />
            <div className="grid w-full flex-1 grid-cols-2 gap-3">
              <div className="rounded-lg border border-emerald-500/20 bg-[#0B101B] p-3.5">
                <p className="font-mono text-[10px] uppercase text-emerald-400">Resolved</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-100">
                  {resolvedCount}
                </p>
              </div>
              <div className="rounded-lg border border-slate-400/12 bg-[#0B101B] p-3.5">
                <p className="font-mono text-[10px] uppercase text-amber-400">Open</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-100">{openCount}</p>
              </div>
              <div className="col-span-2 flex items-center gap-2 rounded-lg border border-slate-400/10 bg-[#0B101B] px-3 py-2 text-[11px] text-slate-400">
                <BarChart3 className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                <span>
                  SLA targets: P1 2h · P2 4h · P3 24h · P4 72h
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

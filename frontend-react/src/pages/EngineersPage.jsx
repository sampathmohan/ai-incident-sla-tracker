import { Briefcase, ShieldAlert, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useOperations } from '../context/OperationsContext';
import { formatTicketCode, getInitials } from '../utils/formatters';
import SlaCountdown from '../components/SlaCountdown';

function EngineerTierColumn({ title, subtitle, badgeClass, engineers, tickets, maxLoad, loading }) {
  return (
    <section className="space-y-3">
      <div className="hairline-border flex items-center justify-between rounded-xl bg-[#0F1623] px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
        </div>
        <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${badgeClass}`}>
          {engineers.length} ENGINEERS
        </span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-xl bg-slate-800/60" />
          ))}
        </div>
      ) : engineers.length === 0 ? (
        <div className="hairline-border rounded-xl bg-[#0F1623] p-8 text-center text-xs text-slate-500">
          No engineers configured in this tier.
        </div>
      ) : (
        <div className="space-y-3">
          {engineers.map((eng) => {
            const count = eng.activeTicketsCount || 0;
            const pct = Math.min(100, Math.round((count / maxLoad) * 100));
            const barColor =
              count >= 4 ? 'bg-red-500' : count >= 2 ? 'bg-amber-500' : 'bg-emerald-500';
            const assignedActive = tickets.filter(
              (t) => t.assignedEngineerId === eng.id && t.status !== 'RESOLVED'
            );

            return (
              <div
                key={eng.id}
                className="hairline-border rounded-xl bg-[#0F1623] p-4 transition-colors hover:border-slate-400/25"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-500/30 bg-[#090D16] font-mono text-xs font-semibold text-slate-200">
                      {getInitials(eng.name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-100">{eng.name}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px]">
                        <span className="rounded border border-indigo-500/25 bg-indigo-500/10 px-1.5 py-0.5 text-indigo-300">
                          {eng.specialization}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Briefcase className="h-3 w-3" />
                          {eng.yearsExperience}y exp
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono text-lg font-semibold tabular-nums text-slate-100">
                      {count}
                    </span>
                    <p className="font-mono text-[10px] text-slate-500">active load</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${Math.max(pct, count > 0 ? 12 : 4)}%` }}
                    />
                  </div>
                </div>

                {/* Filtered Active Tickets Assigned */}
                <div className="mt-4 border-t border-slate-400/10 pt-3">
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Assigned Active Incidents ({assignedActive.length})
                  </p>
                  {assignedActive.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Queue clear — ready for immediate assignment.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {assignedActive.map((ticket) => (
                        <Link
                          key={ticket.id}
                          to="/incidents"
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-400/10 bg-[#0B101B] px-3 py-2 text-xs transition-colors hover:border-indigo-500/35"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="font-mono text-[11px] font-semibold text-indigo-300">
                              {formatTicketCode(ticket.id)}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.2 font-mono text-[10px] font-semibold ${
                                ticket.priority === 'P1'
                                  ? 'bg-red-500/15 text-red-400'
                                  : ticket.priority === 'P2'
                                    ? 'bg-amber-500/15 text-amber-400'
                                    : 'bg-slate-700/60 text-slate-300'
                              }`}
                            >
                              {ticket.priority}
                            </span>
                            <span className="truncate text-slate-200">{ticket.title}</span>
                          </div>
                          <SlaCountdown slaDeadline={ticket.slaDeadline} status={ticket.status} />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function EngineersPage() {
  const { engineers, tickets, loading } = useOperations();

  const tier2 = engineers.filter((e) => e.tier === 'TIER_2');
  const tier1 = engineers.filter((e) => e.tier !== 'TIER_2');
  const maxLoad = Math.max(5, ...engineers.map((e) => e.activeTicketsCount || 0));

  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <div className="hairline-border flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#0F1623] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 text-indigo-400">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-slate-100">
              Tier-1 &amp; Tier-2 Engineer Workload Distribution
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              P1, P2, and ≥70% breach-risk incidents auto-escalate to lowest-load Tier 2 specialists.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
          <ShieldAlert className="h-4 w-4 text-indigo-400" />
          <span>{engineers.length} total responders</span>
        </div>
      </div>

      {/* Split Tier Comparison */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <EngineerTierColumn
          title="Tier 2 · Senior Escalation"
          subtitle="Handles P1, P2, and ≥70% SLA breach-risk incidents"
          badgeClass="border-indigo-500/30 bg-indigo-500/15 text-indigo-300"
          engineers={tier2}
          tickets={tickets}
          maxLoad={maxLoad}
          loading={loading}
        />
        <EngineerTierColumn
          title="Tier 1 · Frontline Triage"
          subtitle="Handles P3, P4, and nominal SLA incidents"
          badgeClass="border-slate-500/30 bg-slate-700/40 text-slate-300"
          engineers={tier1}
          tickets={tickets}
          maxLoad={maxLoad}
          loading={loading}
        />
      </div>
    </div>
  );
}

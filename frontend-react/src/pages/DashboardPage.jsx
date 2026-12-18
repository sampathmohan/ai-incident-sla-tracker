import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  GitBranch,
  Lock,
  Shield,
  Sparkles,
} from 'lucide-react';
import RiskGauge from '../components/RiskGauge';
import SlaCountdown from '../components/SlaCountdown';
import TelemetryKpis from '../components/TelemetryKpis';
import { useAuth } from '../context/AuthContext';
import { useOperations } from '../context/OperationsContext';
import {
  formatDeadlineTime,
  formatTicketCode,
  parseAssignedEngineer,
} from '../utils/formatters';

export default function DashboardPage() {
  const { isEngineer } = useAuth();
  const { tickets, loading, setDrawerOpen } = useOperations();

  const watchlist = useMemo(() => {
    return tickets
      .filter((t) => t.status !== 'RESOLVED')
      .sort((a, b) => {
        const riskDiff = (b.breachProbability || 0) - (a.breachProbability || 0);
        if (Math.abs(riskDiff) > 0.01) return riskDiff;
        const da = a.slaDeadline ? new Date(a.slaDeadline).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.slaDeadline ? new Date(b.slaDeadline).getTime() : Number.MAX_SAFE_INTEGER;
        return da - db;
      })
      .slice(0, 4);
  }, [tickets]);

  const recentFeed = useMemo(() => tickets.slice(0, 6), [tickets]);

  return (
    <div className="space-y-5">
      {/* Employee Role Banner */}
      {!isEngineer && (
        <div className="hairline-border flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#0F1623] px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/12 text-indigo-400">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-slate-100">
                Employee Incident Self-Service Overview
              </h1>
              <p className="mt-0.5 text-xs text-slate-400">
                Submit incidents for automated AI triage and track live SLA commitments with assigned SRE responders.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600/30 bg-slate-800/50 px-2.5 py-1.5 font-mono text-[11px] text-slate-400">
              <Lock className="h-3 w-3" />
              RBAC: USER
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
            >
              + Report Incident
            </button>
          </div>
        </div>
      )}

      {/* Top 4 KPI Telemetry Cards */}
      <TelemetryKpis tickets={tickets} loading={loading} />

      {/* Split Overview Panels */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Critical SLA Watchlist Panel */}
        <section className="hairline-border rounded-xl bg-[#0F1623] p-4 xl:col-span-6">
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-400" />
              <h2 className="text-sm font-semibold text-slate-100">Critical SLA Watchlist</h2>
            </div>
            <Link
              to="/incidents"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
            >
              Open Queue
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-lg bg-slate-800/60" />
              ))}
            </div>
          ) : watchlist.length === 0 ? (
            <div className="rounded-lg border border-slate-400/10 bg-[#0B101B] px-4 py-10 text-center">
              <p className="text-xs font-medium text-slate-300">No active incidents on watchlist</p>
              <p className="mt-1 text-[11px] text-slate-500">
                All open SLA timers are currently clear.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {watchlist.map((ticket) => {
                const assignee = parseAssignedEngineer(ticket.assignedEngineerName);
                const priority = (ticket.priority || 'P3').toUpperCase();
                return (
                  <Link
                    key={ticket.id}
                    to="/incidents"
                    className="block rounded-lg border border-slate-400/12 bg-[#0B101B] p-3.5 transition-colors hover:border-indigo-500/35 hover:bg-[#131C2D]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-indigo-300">
                          {formatTicketCode(ticket.id)}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                            priority === 'P1'
                              ? 'border-red-500/30 bg-red-500/10 text-red-400'
                              : priority === 'P2'
                                ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                                : 'border-slate-500/30 bg-slate-700/30 text-slate-300'
                          }`}
                        >
                          {priority}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {ticket.category}
                        </span>
                      </div>
                      <SlaCountdown slaDeadline={ticket.slaDeadline} status={ticket.status} />
                    </div>

                    <p className="mt-2 truncate text-xs font-medium text-slate-100">
                      {ticket.title}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-400/8 pt-2">
                      <RiskGauge probability={ticket.breachProbability} compact />
                      <span className="font-mono text-[11px] text-slate-400">
                        {assignee.name}
                        {assignee.tier ? ` · ${assignee.tier.replace('_', ' ')}` : ''}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Routing Activity Feed */}
        <section className="hairline-border rounded-xl bg-[#0F1623] p-4 xl:col-span-6">
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-indigo-400" />
              <h2 className="text-sm font-semibold text-slate-100">Recent AI Routing Activity</h2>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500">
              <Sparkles className="h-3 w-3 text-indigo-400" />
              Gemini + RF v1.6
            </span>
          </div>

          {loading ? (
            <div className="space-y-2.5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-800/60" />
              ))}
            </div>
          ) : recentFeed.length === 0 ? (
            <div className="rounded-lg border border-slate-400/10 bg-[#0B101B] px-4 py-10 text-center">
              <p className="text-xs font-medium text-slate-300">No routing events logged yet</p>
              <p className="mt-1 text-[11px] text-slate-500">
                Create an incident to view AI classification and Tier 1/2 assignment decisions.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-400/10 rounded-lg border border-slate-400/10 bg-[#0B101B]">
              {recentFeed.map((ticket) => {
                const assignee = parseAssignedEngineer(ticket.assignedEngineerName);
                const isTier2 = assignee.tier === 'TIER_2';
                const pct = Math.round((ticket.breachProbability || 0) * 100);
                return (
                  <div key={ticket.id} className="flex items-start justify-between gap-3 px-3.5 py-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold text-slate-200">
                          {formatTicketCode(ticket.id)}
                        </span>
                        <span className="text-[11px] text-slate-500">classified as</span>
                        <span className="rounded border border-slate-600/40 bg-slate-800/80 px-1.5 py-0.2 font-mono text-[10px] text-slate-200">
                          {ticket.priority}
                        </span>
                        <span className="rounded border border-slate-600/40 bg-slate-800/80 px-1.5 py-0.2 font-mono text-[10px] text-indigo-300">
                          {ticket.category}
                        </span>
                        <span className="text-[11px] text-slate-500">→</span>
                        <span
                          className={`rounded px-1.5 py-0.2 font-mono text-[10px] font-semibold ${
                            isTier2
                              ? 'bg-indigo-500/15 text-indigo-300'
                              : 'bg-slate-700/50 text-slate-300'
                          }`}
                        >
                          {assignee.tier === 'TIER_2' ? 'TIER 2' : 'TIER 1'}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-300">{ticket.title}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                        Routed to {assignee.name} · Risk {pct}% · {formatDeadlineTime(ticket.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                        ticket.status === 'RESOLVED'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {ticket.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

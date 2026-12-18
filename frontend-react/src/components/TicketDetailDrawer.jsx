import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  UserCheck,
  X,
} from 'lucide-react';
import {
  formatDeadlineTime,
  formatTicketCode,
  getInitials,
  parseAssignedEngineer,
} from '../utils/formatters';
import RiskGauge from './RiskGauge';
import SlaCountdown from './SlaCountdown';

const PRIORITY_STYLES = {
  P1: 'border-red-500/30 bg-red-500/10 text-red-400',
  P2: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  P3: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
  P4: 'border-slate-500/30 bg-slate-500/10 text-slate-400',
};

export default function TicketDetailDrawer({
  ticket,
  onClose,
  isEngineer,
  resolvingId,
  onResolve,
}) {
  if (!ticket) return null;

  const priority = (ticket.priority || 'P3').toUpperCase();
  const category = (ticket.category || 'GENERAL').toUpperCase();
  const resolved = ticket.status === 'RESOLVED';
  const assignee = parseAssignedEngineer(ticket.assignedEngineerName);
  const isResolving = resolvingId === ticket.id;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-slate-400/15 bg-[#0B101B] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-400/12 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-sm font-semibold text-indigo-300">
              {formatTicketCode(ticket.id)}
            </span>
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                PRIORITY_STYLES[priority] || PRIORITY_STYLES.P3
              }`}
            >
              {priority}
            </span>
            <span className="rounded border border-slate-500/25 bg-slate-800/70 px-2 py-0.5 font-mono text-[10px] text-slate-300">
              {category}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-[#161F30] hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Incident Summary
              </span>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  resolved
                    ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                    : 'border border-amber-500/30 bg-amber-500/10 text-amber-300'
                }`}
              >
                {ticket.status || 'OPEN'}
              </span>
            </div>
            <h2 className="text-base font-semibold leading-snug text-slate-100">{ticket.title}</h2>
            <div className="mt-3 rounded-xl border border-slate-400/12 bg-[#0F1623] p-4">
              <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-300">
                {ticket.description}
              </p>
            </div>
          </div>

          {/* Telemetry & SLA Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="hairline-border rounded-xl bg-[#0F1623] p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                AI Breach Risk
              </p>
              <div className="mt-2">
                <RiskGauge probability={ticket.breachProbability} />
              </div>
            </div>

            <div className="hairline-border rounded-xl bg-[#0F1623] p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Live SLA Countdown
              </p>
              <div className="mt-2">
                <SlaCountdown slaDeadline={ticket.slaDeadline} status={ticket.status} />
              </div>
            </div>

            <div className="hairline-border rounded-xl bg-[#0F1623] p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                <Calendar className="h-3 w-3" />
                Created At
              </div>
              <p className="mt-1.5 font-mono text-xs text-slate-200">
                {formatDeadlineTime(ticket.createdAt)}
              </p>
            </div>

            <div className="hairline-border rounded-xl bg-[#0F1623] p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                <Clock className="h-3 w-3" />
                SLA Deadline
              </div>
              <p className="mt-1.5 font-mono text-xs text-slate-200">
                {formatDeadlineTime(ticket.slaDeadline)}
              </p>
            </div>
          </div>

          {/* Assigned Engineer Card */}
          <div className="hairline-border rounded-xl bg-[#0F1623] p-4">
            <div className="mb-3 flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-indigo-400" />
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Assigned Responder
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-500/30 bg-[#090D16] font-mono text-xs font-semibold text-slate-200">
                  {getInitials(assignee.name)}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-100">{assignee.name}</p>
                  <p className="font-mono text-[10px] text-slate-500">
                    ID: {ticket.assignedEngineerId || 'Unassigned'}
                  </p>
                </div>
              </div>
              {assignee.tier && (
                <span
                  className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    assignee.tier === 'TIER_2'
                      ? 'border border-indigo-500/30 bg-indigo-500/15 text-indigo-300'
                      : 'border border-slate-600/40 bg-slate-700/40 text-slate-300'
                  }`}
                >
                  {assignee.tier === 'TIER_2' ? 'TIER 2' : 'TIER 1'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="flex items-center justify-between border-t border-slate-400/12 bg-[#0F1623]/70 px-5 py-3.5">
          {isEngineer ? (
            resolved ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Incident Closed
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onResolve(ticket.id)}
                disabled={isResolving}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                {isResolving ? 'Resolving...' : 'Mark Resolved'}
              </button>
            )
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Lock className="h-3.5 w-3.5 text-slate-500" />
              Resolution restricted to ENGINEER role
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-400/15 bg-[#090D16] px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-[#161F30]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

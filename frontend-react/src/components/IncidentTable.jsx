import { Check, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { formatTicketCode, getInitials, parseAssignedEngineer } from '../utils/formatters';
import RiskGauge from './RiskGauge';
import SlaCountdown from './SlaCountdown';

const PRIORITY_STYLES = {
  P1: 'border-red-500/30 bg-red-500/10 text-red-400',
  P2: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  P3: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
  P4: 'border-slate-500/30 bg-slate-500/10 text-slate-400',
};

const CATEGORY_STYLES = {
  DATABASE: 'border-amber-500/20 bg-amber-500/8 text-amber-300',
  NETWORK: 'border-indigo-500/20 bg-indigo-500/8 text-indigo-300',
  GENERAL: 'border-slate-500/20 bg-slate-500/10 text-slate-300',
};

export default function IncidentTable({
  tickets = [],
  loading = false,
  isEngineer = false,
  resolvingId = null,
  onResolve,
  onSelectTicket,
}) {
  if (loading) {
    return (
      <div className="hairline-border overflow-hidden rounded-xl bg-[#0F1623]">
        <div className="border-b border-slate-400/12 px-4 py-3 text-xs font-medium text-slate-400">
          Synchronizing incident queue...
        </div>
        <div className="divide-y divide-slate-400/10">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-center gap-4 px-4 py-3.5">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-800" />
              <div className="h-4 w-12 animate-pulse rounded bg-slate-800" />
              <div className="h-4 flex-1 animate-pulse rounded bg-slate-800" />
              <div className="h-4 w-28 animate-pulse rounded bg-slate-800" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="hairline-border flex flex-col items-center justify-center rounded-xl bg-[#0F1623] px-6 py-14 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-400/15 bg-[#161F30] text-slate-400">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <p className="mt-3 text-sm font-medium text-slate-200">No matching incidents</p>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          Adjust your search or filter selections, or raise a new incident to trigger AI triage and routing.
        </p>
      </div>
    );
  }

  return (
    <div className="hairline-border overflow-hidden rounded-xl bg-[#0F1623]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-400/12 bg-[#0B101B]/60 font-mono text-[11px] uppercase tracking-wider text-slate-500">
              <th className="px-4 py-2.5 font-medium">Incident ID</th>
              <th className="px-3 py-2.5 font-medium">Priority</th>
              <th className="px-3 py-2.5 font-medium">Category</th>
              <th className="px-3 py-2.5 font-medium">Summary</th>
              <th className="px-3 py-2.5 font-medium">Breach Risk</th>
              <th className="px-3 py-2.5 font-medium">SLA Remaining</th>
              <th className="px-3 py-2.5 font-medium">Assignee</th>
              <th className="px-4 py-2.5 text-right font-medium">
                {isEngineer ? 'Action' : 'Status'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-400/10 text-xs">
            {tickets.map((ticket) => {
              const priority = (ticket.priority || 'P3').toUpperCase();
              const category = (ticket.category || 'GENERAL').toUpperCase();
              const resolved = ticket.status === 'RESOLVED';
              const assignee = parseAssignedEngineer(ticket.assignedEngineerName);
              const isResolving = resolvingId === ticket.id;

              return (
                <tr
                  key={ticket.id}
                  onClick={() => onSelectTicket?.(ticket)}
                  className={`transition-colors hover:bg-[#161F30]/80 ${
                    onSelectTicket ? 'cursor-pointer' : ''
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-indigo-300">
                    {formatTicketCode(ticket.id)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        PRIORITY_STYLES[priority] || PRIORITY_STYLES.P3
                      }`}
                    >
                      {priority === 'P1' && !resolved && (
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
                      )}
                      {priority}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span
                      className={`inline-flex rounded border px-2 py-0.5 font-mono text-[10px] font-medium ${
                        CATEGORY_STYLES[category] || CATEGORY_STYLES.GENERAL
                      }`}
                    >
                      {category}
                    </span>
                  </td>
                  <td className="max-w-xs px-3 py-3">
                    <p className="truncate font-medium text-slate-100" title={ticket.title}>
                      {ticket.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500" title={ticket.description}>
                      {ticket.description}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <RiskGauge probability={ticket.breachProbability} compact />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <SlaCountdown slaDeadline={ticket.slaDeadline} status={ticket.status} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-slate-500/30 bg-[#090D16] font-mono text-[10px] font-semibold text-slate-300">
                        {getInitials(assignee.name)}
                      </div>
                      <span className="text-xs text-slate-200">{assignee.name}</span>
                      {assignee.tier && (
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold ${
                            assignee.tier === 'TIER_2'
                              ? 'border border-indigo-500/30 bg-indigo-500/15 text-indigo-300'
                              : 'border border-slate-600/40 bg-slate-700/40 text-slate-300'
                          }`}
                        >
                          {assignee.tier === 'TIER_2' ? 'TIER 2' : 'TIER 1'}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {isEngineer ? (
                      resolved ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Closed
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onResolve(ticket.id);
                          }}
                          disabled={isResolving}
                          className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {isResolving ? 'Resolving...' : 'Mark Resolved'}
                        </button>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                        <Lock className="h-3 w-3" />
                        {resolved ? 'Resolved' : ticket.status || 'OPEN'}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

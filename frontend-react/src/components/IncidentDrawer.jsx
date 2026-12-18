import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  GitBranch,
  Loader2,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { formatDeadlineTime, formatTicketCode, parseAssignedEngineer } from '../utils/formatters';
import RiskGauge from './RiskGauge';

const SCENARIOS = [
  {
    label: 'Production DB Connection Pool Exhausted',
    title: 'Production DB Connection Pool Exhausted',
    description:
      'Primary PostgreSQL cluster is rejecting new transactions and checkout API calls are failing across all regions with connection timeout errors.',
  },
  {
    label: 'EU-West VPN Gateway 504 Timeout',
    title: 'EU-West VPN Gateway 504 Timeout',
    description:
      'Remote engineering staff on EU-West corporate VPN are seeing intermittent 504 gateway timeouts and degraded DNS resolution.',
  },
  {
    label: 'Dashboard CSS Alignment Issue',
    title: 'Dashboard CSS Alignment Issue',
    description:
      'Minor cosmetic misalignment on the settings footer badge at 1280px viewport width; no functional impact.',
  },
];

const PIPELINE_STEPS = [
  { id: 1, title: 'NLP Triage Classification', detail: 'Analyzing priority & operational domain', icon: Sparkles },
  { id: 2, title: 'Random Forest SLA Risk Scoring', detail: 'Predicting breach probability via v1.6 model', icon: Cpu },
  { id: 3, title: 'Tier-1 / Tier-2 Workload Routing', detail: 'Matching lowest-load specialist engineer', icon: GitBranch },
];

export default function IncidentDrawer({ open, onClose, onSubmitTicket }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pipelineStep, setPipelineStep] = useState(0);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPipelineStep(0);
    setReceipt(null);
    setError('');
  };

  const handleClose = () => {
    if (submitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Both incident title and detailed description are required.');
      return;
    }

    setError('');
    setSubmitting(true);
    setReceipt(null);
    setPipelineStep(1);

    const step2Timer = setTimeout(() => setPipelineStep(2), 380);
    const step3Timer = setTimeout(() => setPipelineStep(3), 760);

    try {
      const [created] = await Promise.all([
        onSubmitTicket({ title: title.trim(), description: description.trim() }),
        new Promise((r) => setTimeout(r, 1100)),
      ]);
      setPipelineStep(4);
      setReceipt(created);
    } catch (err) {
      setError(err.message || 'Failed to submit incident.');
      setPipelineStep(0);
    } finally {
      clearTimeout(step2Timer);
      clearTimeout(step3Timer);
      setSubmitting(false);
    }
  };

  const assignee = receipt ? parseAssignedEngineer(receipt.assignedEngineerName) : null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-xs transition-opacity"
        onClick={handleClose}
      />
      <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-slate-400/15 bg-[#0B101B] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-400/12 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Raise New Incident</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              AI triage scores severity, breach risk, and Tier-1/Tier-2 routing automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-[#161F30] hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {!receipt ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Quick-fill scenario chips */}
              <div>
                <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Quick-Fill Telemetry Scenarios
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SCENARIOS.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      disabled={submitting}
                      onClick={() => {
                        setTitle(s.title);
                        setDescription(s.description);
                        setError('');
                      }}
                      className="rounded-md border border-slate-400/15 bg-[#0F1623] px-2.5 py-1 text-left text-[11px] text-slate-300 transition-colors hover:border-indigo-500/40 hover:bg-[#161F30] hover:text-indigo-200 disabled:opacity-50"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Incident Title
                </label>
                <input
                  type="text"
                  value={title}
                  disabled={submitting}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Production DB Connection Pool Exhausted"
                  className="w-full rounded-lg border border-slate-400/15 bg-[#0F1623] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none transition-colors focus:border-indigo-500/60"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Operational Impact &amp; Description
                </label>
                <textarea
                  rows={4}
                  value={description}
                  disabled={submitting}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe symptoms, affected systems, error codes, and user scope..."
                  className="w-full resize-none rounded-lg border border-slate-400/15 bg-[#0F1623] px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder-slate-500 outline-none transition-colors focus:border-indigo-500/60"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {error}
                </div>
              )}

              {/* Animated AI Pipeline Progress */}
              {pipelineStep > 0 && (
                <div className="space-y-2 rounded-xl border border-indigo-500/20 bg-[#0F1623] p-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-indigo-300">
                    Executing AI Triage Pipeline
                  </p>
                  <div className="space-y-2.5 pt-1">
                    {PIPELINE_STEPS.map((step) => {
                      const Icon = step.icon;
                      const done = pipelineStep > step.id;
                      const active = pipelineStep === step.id;
                      return (
                        <div key={step.id} className="flex items-center gap-3">
                          <div
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                              done
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                                : active
                                  ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300'
                                  : 'border-slate-700 bg-slate-800/50 text-slate-600'
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : active ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Icon className="h-3 w-3" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs font-medium ${
                                done || active ? 'text-slate-100' : 'text-slate-500'
                              }`}
                            >
                              {step.id}. {step.title}
                            </p>
                            <p className="text-[11px] text-slate-500">{step.detail}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={submitting}
                  className="rounded-lg border border-slate-400/15 bg-[#0F1623] px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-[#161F30] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {submitting ? 'Triaging & Routing...' : 'Run AI Triage & Submit'}
                </button>
              </div>
            </form>
          ) : (
            /* Executive Routing Decision Receipt */
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-4">
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                    Routing Decision Receipt
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  Incident persisted to MongoDB Atlas and dispatched to the lowest-workload responder.
                </p>
              </div>

              <div className="hairline-border space-y-3 rounded-xl bg-[#0F1623] p-4">
                <div className="flex items-center justify-between border-b border-slate-400/10 pb-3">
                  <span className="font-mono text-xs font-semibold text-indigo-300">
                    {formatTicketCode(receipt.id)}
                  </span>
                  <span className="rounded border border-slate-600/40 bg-slate-800/70 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                    {receipt.status}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-100">{receipt.title}</p>
                  <p className="mt-1 text-xs text-slate-400">{receipt.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="rounded-lg border border-slate-400/10 bg-[#0B101B] p-2.5">
                    <p className="font-mono text-[10px] uppercase text-slate-500">Priority</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-100">
                      {receipt.priority}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-400/10 bg-[#0B101B] p-2.5">
                    <p className="font-mono text-[10px] uppercase text-slate-500">Category</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-100">
                      {receipt.category}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-400/10 bg-[#0B101B] p-2.5">
                    <p className="font-mono text-[10px] uppercase text-slate-500">Breach Risk</p>
                    <div className="mt-1.5">
                      <RiskGauge probability={receipt.breachProbability} compact />
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-400/10 bg-[#0B101B] p-2.5">
                    <p className="font-mono text-[10px] uppercase text-slate-500">SLA Deadline</p>
                    <p className="mt-1 font-mono text-xs font-medium text-slate-200">
                      {formatDeadlineTime(receipt.slaDeadline)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-indigo-500/20 bg-indigo-500/8 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-indigo-400" />
                    <span className="text-xs text-slate-300">Assigned Engineer</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-100">{assignee?.name}</span>
                    {assignee?.tier && (
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          assignee.tier === 'TIER_2'
                            ? 'bg-indigo-500/20 text-indigo-300'
                            : 'bg-slate-700/60 text-slate-300'
                        }`}
                      >
                        {assignee.tier === 'TIER_2' ? 'TIER 2' : 'TIER 1'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-slate-400/15 bg-[#0F1623] px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-[#161F30]"
                >
                  Submit Another
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500"
                >
                  Done &amp; View Queue
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

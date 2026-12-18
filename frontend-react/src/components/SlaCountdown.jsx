import { useEffect, useState } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';

function formatDuration(ms) {
  const absSeconds = Math.floor(Math.abs(ms) / 1000);
  const hours = Math.floor(absSeconds / 3600);
  const minutes = Math.floor((absSeconds % 3600) / 60);
  const seconds = absSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

export default function SlaCountdown({ slaDeadline, status }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (status === 'RESOLVED' || !slaDeadline) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [slaDeadline, status]);

  if (status === 'RESOLVED') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs text-emerald-400">
        <CheckCircle2 className="h-3 w-3" />
        RESOLVED
      </span>
    );
  }

  if (!slaDeadline) {
    return <span className="font-mono text-xs text-slate-500">—</span>;
  }

  const remainingMs = new Date(slaDeadline).getTime() - now;
  const breached = remainingMs <= 0;
  const urgent = !breached && remainingMs < 30 * 60 * 1000;

  return (
    <div className="flex items-center gap-1.5">
      <Clock
        className={`h-3.5 w-3.5 shrink-0 ${
          breached ? 'text-red-400' : urgent ? 'text-amber-400' : 'text-slate-400'
        }`}
      />
      <span
        className={`font-mono text-xs font-medium tabular-nums ${
          breached ? 'text-red-400' : urgent ? 'text-amber-300' : 'text-slate-200'
        }`}
      >
        {breached ? `-${formatDuration(remainingMs)}` : formatDuration(remainingMs)}
      </span>
      {breached && (
        <span className="rounded bg-red-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-red-400">
          BREACHED
        </span>
      )}
    </div>
  );
}

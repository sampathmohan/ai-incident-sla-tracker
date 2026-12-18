import { getRiskMeta } from '../utils/formatters';

export default function RiskGauge({ probability = 0, compact = false }) {
  const meta = getRiskMeta(probability);
  const activeSegments = Math.max(1, Math.min(5, Math.ceil((meta.pct / 100) * 5)));

  return (
    <div className="flex items-center gap-2.5">
      <div className="flex items-center gap-0.5" aria-label={`Breach risk ${meta.pct}%`}>
        {[1, 2, 3, 4, 5].map((segment) => (
          <span
            key={segment}
            className={`h-3 w-1.5 rounded-[2px] transition-colors ${
              segment <= activeSegments ? meta.barClass : 'bg-slate-800'
            }`}
          />
        ))}
      </div>
      <span className={`font-mono text-xs font-medium tabular-nums ${meta.textClass}`}>
        {meta.pct.toFixed(1)}%
      </span>
      {!compact && (
        <span className="hidden font-mono text-[10px] tracking-wider text-slate-500 xl:inline">
          {meta.label}
        </span>
      )}
    </div>
  );
}

import { useLocation } from 'react-router-dom';
import { ChevronRight, Plus, RefreshCw } from 'lucide-react';

const ROUTE_TITLES = {
  '/dashboard': 'Executive Operations Overview',
  '/incidents': 'Incident Queue & Triage Workspace',
  '/engineers': 'Engineer Roster & Capacity',
  '/analytics': 'SLA & AI Telemetry Analytics',
  '/profile': 'Account & RBAC Permissions',
};

export default function TopBar({ isEngineer, onOpenNewIncident, onRefresh, refreshing }) {
  const { pathname } = useLocation();
  const title = ROUTE_TITLES[pathname] || 'Command Center';

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-400/12 bg-[#0B101B]/90 px-6 backdrop-blur-md">
      {/* Dynamic Breadcrumb */}
      <div className="flex min-w-0 items-center gap-2 text-xs">
        <span className="hidden font-mono text-slate-500 sm:inline">
          {isEngineer ? 'SRE Command' : 'Employee Portal'}
        </span>
        <ChevronRight className="hidden h-3.5 w-3.5 text-slate-600 sm:inline" />
        <span className="truncate font-medium text-slate-100">{title}</span>
      </div>

      {/* Global Actions */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          title="Refresh telemetry"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-400/15 bg-[#0F1623] px-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-[#161F30] hover:text-slate-100 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Sync</span>
        </button>

        <button
          type="button"
          onClick={onOpenNewIncident}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white shadow-sm shadow-indigo-950/50 transition-colors hover:bg-indigo-500"
        >
          <Plus className="h-3.5 w-3.5" />
          New Incident
        </button>
      </div>
    </header>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { Filter, Search } from 'lucide-react';
import IncidentTable from '../components/IncidentTable';
import TicketDetailDrawer from '../components/TicketDetailDrawer';
import { useAuth } from '../context/AuthContext';
import { useOperations } from '../context/OperationsContext';
import { formatTicketCode, parseAssignedEngineer } from '../utils/formatters';

const STATUS_FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'OPEN', label: 'Open' },
  { id: 'HIGH_RISK', label: 'High Risk ≥70%' },
  { id: 'TIER_2', label: 'Tier 2 Escalated' },
  { id: 'RESOLVED', label: 'Resolved' },
];

export default function IncidentsPage() {
  const { isEngineer } = useAuth();
  const { tickets, loading, resolvingId, resolveTicket } = useOperations();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  const searchRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      const priority = (t.priority || 'P3').toUpperCase();
      const category = (t.category || 'GENERAL').toUpperCase();
      const assignee = parseAssignedEngineer(t.assignedEngineerName);

      if (statusFilter === 'OPEN' && t.status === 'RESOLVED') return false;
      if (statusFilter === 'HIGH_RISK' && (t.breachProbability || 0) < 0.7) return false;
      if (statusFilter === 'TIER_2' && assignee.tier !== 'TIER_2') return false;
      if (statusFilter === 'RESOLVED' && t.status !== 'RESOLVED') return false;

      if (priorityFilter !== 'ALL' && priority !== priorityFilter) return false;
      if (categoryFilter !== 'ALL' && category !== categoryFilter) return false;

      if (!q) return true;
      return (
        formatTicketCode(t.id).toLowerCase().includes(q) ||
        (t.id || '').toLowerCase().includes(q) ||
        (t.title || '').toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        category.toLowerCase().includes(q) ||
        (t.assignedEngineerName || '').toLowerCase().includes(q)
      );
    });
  }, [tickets, statusFilter, priorityFilter, categoryFilter, searchQuery]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) || null,
    [tickets, selectedTicketId]
  );

  return (
    <div className="space-y-4">
      {/* Search & Filter Controls */}
      <div className="hairline-border space-y-3 rounded-xl bg-[#0F1623] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative min-w-[240px] flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ticket ID, title, description, assignee..."
              className="w-full rounded-lg border border-slate-400/15 bg-[#090D16] py-2 pl-8 pr-12 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/60"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-slate-700 bg-[#0F1623] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
              ⌘K
            </kbd>
          </div>

          {/* Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Filter className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden sm:inline">Filters:</span>
            </div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-lg border border-slate-400/15 bg-[#090D16] px-2.5 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-indigo-500/60"
            >
              <option value="ALL">All Priorities</option>
              <option value="P1">P1 Critical</option>
              <option value="P2">P2 High</option>
              <option value="P3">P3 Normal</option>
              <option value="P4">P4 Low</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-400/15 bg-[#090D16] px-2.5 py-1.5 font-mono text-xs text-slate-200 outline-none focus:border-indigo-500/60"
            >
              <option value="ALL">All Categories</option>
              <option value="DATABASE">DATABASE</option>
              <option value="NETWORK">NETWORK</option>
              <option value="GENERAL">GENERAL</option>
            </select>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-400/10 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_FILTERS.map((filter) => {
              const active = statusFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setStatusFilter(filter.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border border-indigo-500/30 bg-indigo-500/15 text-indigo-200'
                      : 'border border-transparent text-slate-400 hover:bg-[#161F30] hover:text-slate-200'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            Showing {filteredTickets.length} of {tickets.length} · Click any row for details
          </span>
        </div>
      </div>

      {/* Incident Queue Table */}
      <IncidentTable
        tickets={filteredTickets}
        loading={loading}
        isEngineer={isEngineer}
        resolvingId={resolvingId}
        onResolve={resolveTicket}
        onSelectTicket={(ticket) => setSelectedTicketId(ticket.id)}
      />

      {/* Ticket Detail Slide-Over Drawer */}
      <TicketDetailDrawer
        ticket={selectedTicket}
        onClose={() => setSelectedTicketId(null)}
        isEngineer={isEngineer}
        resolvingId={resolvingId}
        onResolve={resolveTicket}
      />
    </div>
  );
}

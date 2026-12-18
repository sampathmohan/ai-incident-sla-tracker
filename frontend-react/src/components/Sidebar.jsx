import { NavLink } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Cpu,
  Database,
  LayoutDashboard,
  LayoutList,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Server,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { getInitials } from '../utils/formatters';

export default function Sidebar({
  user,
  isEngineer,
  collapsed,
  onToggleCollapse,
  services,
  onLogout,
}) {
  const navItems = [
    { to: '/dashboard', label: 'Operations Overview', icon: LayoutDashboard },
    { to: '/incidents', label: 'Incident Queue', icon: LayoutList },
    ...(isEngineer
      ? [
          { to: '/engineers', label: 'Engineer Roster', icon: Users },
          { to: '/analytics', label: 'SLA Telemetry', icon: BarChart3 },
        ]
      : []),
    { to: '/profile', label: 'Account & RBAC', icon: UserCheck },
  ];

  const heartbeats = [
    { label: 'Spring Core :8080', up: services.spring, icon: Server },
    { label: 'AI Triage :8000', up: services.ml, icon: Cpu },
    { label: 'Atlas DB', up: services.atlas, icon: Database },
  ];

  return (
    <aside
      className={`flex h-screen shrink-0 flex-col border-r border-slate-400/12 bg-[#0B101B] transition-all duration-200 ${
        collapsed ? 'w-[68px]' : 'w-[240px]'
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between border-b border-slate-400/12 px-3.5">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 text-indigo-400">
            <ShieldCheck className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-semibold tracking-tight text-slate-100">
                  AegisOps
                </span>
                <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-300">
                  AI
                </span>
              </div>
              <p className="truncate font-mono text-[10px] text-slate-500">SLA COMMAND</p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-[#161F30] hover:text-slate-200"
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-2.5">
        {!collapsed && (
          <p className="px-2.5 pb-1.5 pt-1 font-mono text-[10px] font-medium uppercase tracking-wider text-slate-500">
            Navigation
          </p>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border border-indigo-500/30 bg-indigo-500/12 text-indigo-200'
                    : 'border border-transparent text-slate-400 hover:bg-[#161F30] hover:text-slate-200'
                } ${collapsed ? 'justify-center px-0' : ''}`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </>
              )}
            </NavLink>
          );
        })}

        {/* Microservice Heartbeats */}
        <div className="pt-5">
          {!collapsed && (
            <div className="flex items-center justify-between px-2.5 pb-2">
              <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Telemetry Mesh
              </span>
              <Activity className="h-3 w-3 text-slate-500" />
            </div>
          )}
          <div className="space-y-1">
            {heartbeats.map((svc) => {
              const Icon = svc.icon;
              return (
                <div
                  key={svc.label}
                  title={`${svc.label} — ${svc.up ? 'Online' : 'Standby / Unreachable'}`}
                  className={`flex items-center rounded-md px-2.5 py-1.5 text-[11px] ${
                    collapsed ? 'justify-center px-0' : 'justify-between'
                  }`}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    {!collapsed && <span className="truncate text-slate-400">{svc.label}</span>}
                  </div>
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      svc.up
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.65)]'
                        : 'bg-amber-400'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Bottom User Profile Card */}
      <div className="border-t border-slate-400/12 p-2.5">
        <div
          className={`flex items-center rounded-lg border border-slate-400/12 bg-[#0F1623] p-2 ${
            collapsed ? 'flex-col gap-2' : 'justify-between gap-2'
          }`}
        >
          <NavLink
            to="/profile"
            title="Account & RBAC Permissions"
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded transition-opacity hover:opacity-90"
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                isEngineer
                  ? 'border border-indigo-500/30 bg-indigo-500/15 text-indigo-300'
                  : 'border border-slate-500/30 bg-slate-700/40 text-slate-200'
              }`}
            >
              {getInitials(user?.name)}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-slate-100">{user?.name}</p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span
                    className={`rounded px-1.5 py-0.2 font-mono text-[9px] font-semibold uppercase ${
                      isEngineer
                        ? 'bg-indigo-500/20 text-indigo-300'
                        : 'bg-slate-700/60 text-slate-300'
                    }`}
                  >
                    {user?.role}
                  </span>
                  <span className="truncate text-[10px] text-slate-500">{user?.department}</span>
                </div>
              </div>
            )}
          </NavLink>
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-[#161F30] hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

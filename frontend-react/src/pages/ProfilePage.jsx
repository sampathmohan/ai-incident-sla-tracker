import { CheckCircle2, KeyRound, Mail, Shield, ShieldCheck, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';

function decodeJwtPayload(token) {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

const PERMISSIONS_MATRIX = [
  {
    capability: 'Authenticate & Provision Account',
    endpoint: 'POST /api/auth/login · /register',
    userAllowed: true,
    engineerAllowed: true,
  },
  {
    capability: 'Raise Incident Ticket (AI Triage & Routing)',
    endpoint: 'POST /api/tickets',
    userAllowed: true,
    engineerAllowed: true,
  },
  {
    capability: 'View Incident Queue & Live SLA Timers',
    endpoint: 'GET /api/tickets',
    userAllowed: true,
    engineerAllowed: true,
  },
  {
    capability: 'Mark Incident Resolved & Free Engineer Load',
    endpoint: 'PUT /api/tickets/{id}/resolve',
    userAllowed: false,
    engineerAllowed: true,
  },
  {
    capability: 'Inspect Tier-1 / Tier-2 Engineer Capacity Roster',
    endpoint: 'GET /api/engineers',
    userAllowed: false,
    engineerAllowed: true,
  },
  {
    capability: 'Access SLA & AI Telemetry Analytics Workspace',
    endpoint: 'UI Route /analytics',
    userAllowed: false,
    engineerAllowed: true,
  },
];

export default function ProfilePage() {
  const { user, token, isEngineer } = useAuth();
  const claims = token ? decodeJwtPayload(token) : null;
  const expiresAt = claims?.exp ? new Date(claims.exp * 1000).toLocaleString() : 'Active';

  return (
    <div className="space-y-5">
      {/* Account & JWT Session Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="hairline-border rounded-xl bg-[#0F1623] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl font-mono text-sm font-semibold ${
                  isEngineer
                    ? 'border border-indigo-500/35 bg-indigo-500/15 text-indigo-300'
                    : 'border border-slate-500/35 bg-slate-800 text-slate-200'
                }`}
              >
                {getInitials(user?.name)}
              </div>
              <div>
                <h1 className="text-base font-semibold text-slate-100">{user?.name}</h1>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                  <Mail className="h-3.5 w-3.5 text-slate-500" />
                  <span className="font-mono">{user?.email}</span>
                </div>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                isEngineer
                  ? 'border-indigo-500/35 bg-indigo-500/15 text-indigo-300'
                  : 'border-slate-500/30 bg-slate-800 text-slate-300'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              ROLE: {user?.role}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-400/10 pt-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-400/10 bg-[#0B101B] p-3">
              <p className="font-mono text-[10px] uppercase text-slate-500">Department</p>
              <p className="mt-1 text-xs font-medium text-slate-100">{user?.department}</p>
            </div>
            <div className="rounded-lg border border-slate-400/10 bg-[#0B101B] p-3">
              <p className="font-mono text-[10px] uppercase text-slate-500">Authorization Scope</p>
              <p className="mt-1 font-mono text-xs text-slate-200">
                {isEngineer ? 'FULL SRE / ADMIN RBAC' : 'SELF-SERVICE PORTAL'}
              </p>
            </div>
          </div>
        </section>

        {/* Active JWT Session Status */}
        <section className="hairline-border rounded-xl bg-[#0F1623] p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-slate-100">Active JWT Session</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              VERIFIED
            </span>
          </div>

          <div className="mt-4 space-y-2.5 font-mono text-xs">
            <div className="flex items-center justify-between rounded-lg border border-slate-400/10 bg-[#0B101B] px-3 py-2">
              <span className="text-slate-500">Subject</span>
              <span className="text-slate-200">{claims?.sub || user?.email}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-400/10 bg-[#0B101B] px-3 py-2">
              <span className="text-slate-500">Token Type</span>
              <span className="text-indigo-300">Bearer HS384/HS256</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-slate-400/10 bg-[#0B101B] px-3 py-2">
              <span className="text-slate-500">Expires</span>
              <span className="text-slate-200">{expiresAt}</span>
            </div>
          </div>
        </section>
      </div>

      {/* Role Permissions Matrix */}
      <section className="hairline-border overflow-hidden rounded-xl bg-[#0F1623]">
        <div className="flex items-center justify-between border-b border-slate-400/12 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Backend RBAC Permissions Matrix
            </h2>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            Enforced by Spring Security FilterChain
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-400/12 bg-[#0B101B]/60 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-5 py-2.5 font-medium">Operation / Resource</th>
                <th className="px-4 py-2.5 font-medium">Endpoint / Route</th>
                <th className="px-4 py-2.5 text-center font-medium">USER (Employee)</th>
                <th className="px-5 py-2.5 text-center font-medium">ENGINEER (SRE Ops)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10">
              {PERMISSIONS_MATRIX.map((row) => (
                <tr key={row.capability} className="hover:bg-[#161F30]/60">
                  <td className="px-5 py-3 font-medium text-slate-200">{row.capability}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-400">{row.endpoint}</td>
                  <td className="px-4 py-3 text-center">
                    {row.userAllowed ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Allow
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-red-400">
                        <XCircle className="h-3.5 w-3.5" />
                        403 Denied
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-center">
                    {row.engineerAllowed ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Allow
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-red-400">
                        <XCircle className="h-3.5 w-3.5" />
                        403 Denied
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

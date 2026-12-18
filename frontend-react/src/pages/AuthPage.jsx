import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  Database,
  Lock,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const { isAuthenticated, login, register } = useAuth();
  const { addToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('USER');
  const [department, setDepartment] = useState('Product Engineering');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    if (isRegister && (!name.trim() || password.length < 6)) {
      setError('Full name and a password of at least 6 characters are required.');
      return;
    }

    setSubmitting(true);
    try {
      const result = isRegister
        ? await register({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          department: department.trim() || 'General Operations',
        })
        : await login(email.trim(), password);

      addToast({
        title: `Welcome, ${result.name}`,
        description: `Signed in as ${result.role} (${result.department})`,
        type: 'success',
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPassword, label) => {
    setError('');
    setSubmitting(true);
    try {
      const result = await login(demoEmail, demoPassword);
      addToast({
        title: `${label} session active`,
        description: `Authenticated as ${result.email} [${result.role}]`,
        type: 'success',
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Demo login failed. Ensure Spring Boot backend is running on :8080.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#090D16] lg:grid-cols-12">
      {/* Left Brand & Live Architecture Preview */}
      <div className="bg-ops-grid relative hidden flex-col justify-between border-r border-slate-400/12 p-10 lg:col-span-7 lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.14),transparent_48%)]" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-indigo-500/35 bg-indigo-500/15 text-indigo-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-semibold tracking-tight text-slate-100">
              AI-Driven IT Incident & SLA Tracker
            </span>
            <p className="font-mono text-[11px] text-slate-500">INCIDENT &amp; SLA TELEMETRY</p>
          </div>
        </div>

        <div className="relative z-10 max-w-xl space-y-6">
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 font-mono text-[11px] text-indigo-300">
              <Cpu className="h-3 w-3" />
              Random Forest v1.6 · 93% Breach Recall
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
              <Sparkles className="h-3 w-3" />
              Gemini Auto-Triage
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-500/25 bg-slate-800/70 px-3 py-1 font-mono text-[11px] text-slate-300">
              <Database className="h-3 w-3" />
              MongoDB Atlas
            </span>
          </div>

          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-slate-50 xl:text-4xl">
            Predictive SLA Intelligence &amp; Automated Tier-2 Escalation
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">
            Classify incoming IT incidents in milliseconds, score SLA breach risk before queues back up,
            and route critical outages directly to lowest-load Tier-2 specialists.
          </p>

          {/* Live Architecture Preview Card */}
          <div className="hairline-border rounded-xl bg-[#0F1623]/95 p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-slate-400/10 pb-2.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Live Routing Pipeline Preview
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                ONLINE
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 font-mono text-xs">
              <div className="rounded-lg border border-slate-400/10 bg-[#090D16] p-3">
                <p className="text-[10px] text-slate-500">TICKET INGRESS</p>
                <p className="mt-1 font-semibold text-red-400">P1 · DATABASE</p>
                <p className="mt-0.5 text-[10px] text-slate-500">2h SLA Policy</p>
              </div>
              <div className="rounded-lg border border-slate-400/10 bg-[#090D16] p-3">
                <p className="text-[10px] text-slate-500">BREACH SCORE</p>
                <p className="mt-1 font-semibold text-amber-400">97.0% RISK</p>
                <p className="mt-0.5 text-[10px] text-slate-500">Escalation ≥70%</p>
              </div>
              <div className="rounded-lg border border-indigo-500/25 bg-indigo-500/8 p-3">
                <p className="text-[10px] text-indigo-300">DISPATCH</p>
                <p className="mt-1 font-semibold text-slate-100">TIER_2 SRE</p>
                <p className="mt-0.5 text-[10px] text-slate-400">Min-Load Route</p>
              </div>
            </div>
          </div>
        </div>

        {/* Trust Metrics */}
        <div className="relative z-10 grid max-w-xl grid-cols-3 gap-4 border-t border-slate-400/12 pt-6">
          <div>
            <p className="font-mono text-lg font-semibold text-slate-100">&lt;120ms</p>
            <p className="text-xs text-slate-500">Inference &amp; Triage</p>
          </div>
          <div>
            <p className="font-mono text-lg font-semibold text-slate-100">JWT RBAC</p>
            <p className="text-xs text-slate-500">Stateless Auth Guard</p>
          </div>
          <div>
            <p className="font-mono text-lg font-semibold text-slate-100">Tier 1 / 2</p>
            <p className="text-xs text-slate-500">Workload Balancing</p>
          </div>
        </div>
      </div>

      {/* Right Crisp Auth Form */}
      <div className="flex items-center justify-center p-6 sm:p-10 lg:col-span-5">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/35 bg-indigo-500/15 text-indigo-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold text-slate-100">AegisOps Enterprise</span>
          </div>

          <div className="hairline-border rounded-2xl bg-[#0F1623] p-6 shadow-2xl shadow-black/50 sm:p-7">
            {/* Mode Switcher */}
            <div className="mb-6 grid grid-cols-2 rounded-lg border border-slate-400/12 bg-[#090D16] p-1">
              <Link
                to="/login"
                className={`rounded-md py-1.5 text-center text-xs font-medium transition-colors ${!isRegister
                    ? 'bg-[#161F30] text-slate-100 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                  }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={`rounded-md py-1.5 text-center text-xs font-medium transition-colors ${isRegister
                    ? 'bg-[#161F30] text-slate-100 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                  }`}
              >
                Create Account
              </Link>
            </div>

            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-100">
                {isRegister ? 'Provision workspace access' : 'Sign in to Command Center'}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {isRegister
                  ? 'Select your operational role to configure RBAC permissions.'
                  : 'Authenticate with your enterprise credentials or use a demo persona.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <>
                  {/* Role Selector Cards */}
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Access Role
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRole('USER')}
                        className={`rounded-lg border p-3 text-left transition-colors ${role === 'USER'
                            ? 'border-indigo-500/50 bg-indigo-500/12'
                            : 'border-slate-400/12 bg-[#090D16] hover:border-slate-400/25'
                          }`}
                      >
                        <UserCheck
                          className={`h-4 w-4 ${role === 'USER' ? 'text-indigo-400' : 'text-slate-400'}`}
                        />
                        <p className="mt-2 text-xs font-semibold text-slate-100">Employee Portal</p>
                        <p className="font-mono text-[10px] text-slate-400">ROLE: USER</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole('ENGINEER')}
                        className={`rounded-lg border p-3 text-left transition-colors ${role === 'ENGINEER'
                            ? 'border-indigo-500/50 bg-indigo-500/12'
                            : 'border-slate-400/12 bg-[#090D16] hover:border-slate-400/25'
                          }`}
                      >
                        <Wrench
                          className={`h-4 w-4 ${role === 'ENGINEER' ? 'text-indigo-400' : 'text-slate-400'
                            }`}
                        />
                        <p className="mt-2 text-xs font-semibold text-slate-100">SRE / IT Engineer</p>
                        <p className="font-mono text-[10px] text-slate-400">ROLE: ENGINEER</p>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="w-full rounded-lg border border-slate-400/15 bg-[#090D16] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/60"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        Department
                      </label>
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder="Cloud Infrastructure"
                        className="w-full rounded-lg border border-slate-400/15 bg-[#090D16] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/60"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Enterprise Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@servicenow.local"
                  className="w-full rounded-lg border border-slate-400/15 bg-[#090D16] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/60"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-400/15 bg-[#090D16] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/60"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-60"
              >
                <Lock className="h-3.5 w-3.5" />
                {submitting
                  ? 'Authenticating...'
                  : isRegister
                    ? 'Create Enterprise Account'
                    : 'Sign In'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            {/* One-Click Demo Quick-Access Pills */}
            <div className="mt-6 border-t border-slate-400/12 pt-5">
              <p className="mb-2.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                One-Click Sandbox Access
              </p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() =>
                    handleDemoLogin('admin@servicenow.local', 'Admin@123', 'Demo SRE Engineer')
                  }
                  className="flex items-center justify-between rounded-lg border border-indigo-500/25 bg-indigo-500/8 px-3 py-2 text-left text-xs text-indigo-200 transition-colors hover:bg-indigo-500/15 disabled:opacity-50"
                >
                  <span className="font-medium">Sign in as Demo SRE Engineer</span>
                  <span className="font-mono text-[10px] text-indigo-300">ENGINEER</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() =>
                    handleDemoLogin('user@servicenow.local', 'User@123', 'Demo Employee')
                  }
                  className="flex items-center justify-between rounded-lg border border-slate-400/15 bg-[#090D16] px-3 py-2 text-left text-xs text-slate-300 transition-colors hover:bg-[#161F30] disabled:opacity-50"
                >
                  <span className="font-medium">Sign in as Demo Employee</span>
                  <span className="font-mono text-[10px] text-slate-400">USER</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

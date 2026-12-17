import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, Lock, Mail } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const HOME_BY_ROLE = {
  platform_super_admin: '/super-admin/dashboard',
  hospital_admin: '/dashboard',
  doctor: '/dashboard/appointments',
  receptionist: '/dashboard/patients',
  nurse: '/dashboard/patients',
  lab_technician: '/dashboard/lab',
  pharmacist: '/dashboard/pharmacy',
  accountant: '/dashboard/billing',
  patient: '/portal',
};

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const authError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    clearError();
    const result = await login(email.trim(), password);
    if (!result.success) {
      setError(result.error);
      return;
    }

    navigate(HOME_BY_ROLE[result.user.role] || '/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="lg:col-span-5 bg-gradient-to-br from-teal-700 via-emerald-700 to-cyan-800 text-white p-7 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/15 px-3 py-1.5 rounded-full text-xs font-medium mb-6">
              <Activity className="w-4 h-4 text-emerald-200" />
              PhysiotherapyHMS
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
              Hospital Management & Physiotherapy
            </h1>
            <p className="mt-2.5 text-sm text-emerald-50/90 leading-relaxed">
              Sign in to your hospital workspace or patient portal. Your account permissions determine which services you can access.
            </p>
          </div>
          <div className="mt-8 pt-5 border-t border-white/15 text-xs text-emerald-100/85">
            New patient?{' '}
            <Link to="/signup" className="underline font-semibold text-white hover:text-emerald-200">
              Create a patient account
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold">Sign in</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Use the email address and password linked to your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {(error || authError) && (
              <div role="alert" className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
                {error || authError}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="block text-sm font-medium mb-1.5">Email address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@hospital.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Your password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="text-right">
              <Link to="/forgot-password" className="text-sm text-teal-600 dark:text-teal-400 font-semibold hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition shadow-sm"
            >
              {isLoading ? 'Signing in…' : 'Sign in'}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

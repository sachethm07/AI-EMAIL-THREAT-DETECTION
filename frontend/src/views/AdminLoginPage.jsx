import React, { useState } from 'react';
import {
  ShieldAlert,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  KeyRound,
  Terminal,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage({
  onNavigateAnalyst,
  onNavigateHome,
  onNavigateTerms,
  onLoginSuccess,
}) {
  const { login, logout, quickDemoLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleLink = (e, fn) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (fn) fn();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please provide both administrator email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const profile = await login(email.trim(), password);
      if (profile.role !== 'admin') {
        logout();
        setError(
          `Access Denied: Your account role is "${profile.role}". The Administrator Security Console is strictly restricted to administrator credentials. Please use the Threat Analyst Log In page.`
        );
        return;
      }
      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify administrator credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickAdminLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await quickDemoLogin('admin');
      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (err) {
      setError(err.message || 'Administrator demo authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-14rem)] flex flex-col justify-center items-center py-6 px-4 sm:px-6">
      <div className="w-full max-w-md space-y-5">
        {/* Back Link */}
        <div className="flex items-center justify-between">
          <a
            href="/"
            onClick={(e) => handleLink(e, onNavigateHome)}
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 font-medium transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </a>

          <a
            href="/login"
            onClick={(e) => handleLink(e, onNavigateAnalyst)}
            className="inline-flex items-center gap-1.5 text-sm text-cyan-700 dark:text-cyan-400 hover:text-cyan-600 dark:hover:text-cyan-300 font-semibold transition"
          >
            <User className="w-4 h-4" />
            Analyst Log In &rarr;
          </a>
        </div>

        {/* Portal Separation Switcher Tabs */}
        <div className="grid grid-cols-2 p-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-sm font-semibold shadow-sm">
          <a
            href="/login"
            onClick={(e) => handleLink(e, onNavigateAnalyst)}
            className="py-2.5 px-3 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition flex items-center justify-center gap-2"
          >
            <User className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span>Threat Analyst</span>
          </a>

          <button
            type="button"
            className="py-2.5 px-3 rounded-lg bg-gradient-to-r from-rose-50 to-amber-50 dark:from-rose-900/50 dark:to-amber-900/40 text-amber-800 dark:text-amber-300 border border-amber-400/50 dark:border-amber-500/30 shadow-sm flex items-center justify-center gap-2 font-bold cursor-default"
          >
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <span>Administrator</span>
          </button>
        </div>

        {/* Card Container */}
        <div className="bg-white/95 dark:bg-slate-900/95 border border-rose-200 dark:border-rose-900/40 rounded-2xl p-6 sm:p-8 shadow-xl dark:shadow-2xl backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-600 via-amber-500 to-red-600"></div>

          {/* Header */}
          <div className="text-center space-y-2 mb-6">
            <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500/15 to-amber-500/15 border border-rose-500/35 p-2 shadow-md">
              <KeyRound className="w-8 h-8 text-amber-600 dark:text-amber-400" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300">
              <Lock className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              Restricted // Root Tier Access
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Administrator Security Console
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
              Privileged authentication for platform administrators, security leads, and SOC directors.
            </p>
          </div>

          {/* 1-Click Admin Demo Access Card */}
          <div className="bg-slate-50 dark:bg-slate-950/80 border border-rose-200 dark:border-rose-900/40 rounded-xl p-4 mb-6 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1.5 font-semibold text-rose-700 dark:text-rose-300">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Instant 1-Click Admin Access</span>
              </div>
              <span className="text-xs font-mono uppercase bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 px-2 py-0.5 rounded border border-rose-300 dark:border-rose-800/60 font-semibold">
                Admin Role
              </span>
            </div>

            <button
              type="button"
              onClick={handleQuickAdminLogin}
              disabled={submitting}
              className="w-full p-3 rounded-lg bg-white dark:bg-rose-950/40 hover:bg-rose-50 dark:hover:bg-rose-900/50 border border-rose-300 dark:border-rose-500/30 text-slate-900 dark:text-rose-200 font-medium transition text-left flex items-center justify-between group"
            >
              <div className="flex flex-col">
                <span className="font-bold text-xs sm:text-sm uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Platform Administrator
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                  admin@sentinmail.org &bull; Full Privileges
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-rose-600 dark:text-rose-400 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Error Notice */}
          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/40 text-rose-800 dark:text-rose-200 text-sm flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          {/* Admin Credentials Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Administrator Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  placeholder="admin@sentinmail.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 font-mono transition"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="admin-password" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Master Administrative Password
                </label>
                <span className="text-xs text-slate-500 font-mono">
                  (Demo: AdminPassword123!)
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter administrator password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 font-mono transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-rose-900/20 transition flex items-center justify-center gap-2 mt-2"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Verifying Administrative Authority...</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Authenticate Administrator Session</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Navigation to Analyst Login */}
          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800/80 text-center text-sm text-slate-600 dark:text-slate-400 space-y-2">
            <div>
              Not a system administrator?{' '}
              <a
                href="/login"
                onClick={(e) => handleLink(e, onNavigateAnalyst)}
                className="text-cyan-700 dark:text-cyan-400 font-bold hover:text-cyan-600 dark:hover:text-cyan-300 underline underline-offset-2 transition"
              >
                Go to Threat Analyst Log In
              </a>
            </div>

            {onNavigateTerms && (
              <div className="text-xs text-slate-500">
                Administrative sessions are logged under the{' '}
                <a
                  href="/terms"
                  onClick={(e) => handleLink(e, onNavigateTerms)}
                  className="text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-300 underline underline-offset-2 transition"
                >
                  Terms and Conditions
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Security Disclaimers Badge */}
        <div className="text-center text-xs text-slate-500 flex items-center justify-center gap-2 font-mono">
          <Terminal className="w-4 h-4 text-rose-500/70" />
          <span>Restricted Portal &bull; Role-Enforced Authorization &bull; Audit Logged</span>
        </div>
      </div>
    </div>
  );
}

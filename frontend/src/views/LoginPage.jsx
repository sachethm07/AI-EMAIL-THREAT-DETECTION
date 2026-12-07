import React, { useState } from 'react';
import {
  Sparkles,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Terminal,
  Shield,
  ShieldAlert,
  User,
  Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import iconSvg from '../assets/sentinmail-icon.svg';

export default function LoginPage({
  onNavigateSignup,
  onNavigateHome,
  onNavigateAdmin,
  onNavigateTerms,
  onLoginSuccess,
  redirectNotice,
}) {
  const { login, quickDemoLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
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

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify your email and password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickAnalystLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await quickDemoLogin('analyst');
      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (err) {
      setError(err.message || 'Analyst demo authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-14rem)] flex flex-col justify-center items-center py-6 px-4 sm:px-6">
      <div className="w-full max-w-md space-y-5">
        {/* Top Navigation */}
        <div className="flex items-center justify-between">
          <a
            href="/"
            onClick={(e) => handleLink(e, onNavigateHome)}
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 font-medium transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </a>

          {onNavigateAdmin && (
            <a
              href="/admin-login"
              onClick={(e) => handleLink(e, onNavigateAdmin)}
              className="inline-flex items-center gap-1.5 text-sm text-amber-700 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 font-semibold transition"
            >
              <ShieldAlert className="w-4 h-4" />
              Admin Portal &rarr;
            </a>
          )}
        </div>

        {/* Portal Separation Switcher Tabs */}
        <div className="grid grid-cols-2 p-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-sm font-semibold shadow-sm">
          <button
            type="button"
            className="py-2.5 px-3 rounded-lg bg-cyan-50 dark:bg-cyan-950/70 text-cyan-800 dark:text-cyan-300 border border-cyan-500/35 shadow-sm flex items-center justify-center gap-2 font-bold cursor-default"
          >
            <User className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span>Threat Analyst</span>
          </button>

          <a
            href="/admin-login"
            onClick={(e) => handleLink(e, onNavigateAdmin)}
            className="py-2.5 px-3 rounded-lg text-slate-600 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-300 transition flex items-center justify-center gap-2"
          >
            <ShieldAlert className="w-4 h-4 text-rose-500 dark:text-rose-400" />
            <span>Administrator</span>
          </a>
        </div>

        {/* Protected Redirect Notice */}
        {redirectNotice && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-300 dark:border-cyan-700/60 text-cyan-900 dark:text-cyan-200 text-xs sm:text-sm flex items-start gap-2.5"
          >
            <Info className="w-4 h-4 shrink-0 text-cyan-600 dark:text-cyan-400 mt-0.5" />
            <span>
              Authentication is required to view <span className="font-mono font-semibold">{redirectNotice}</span>. Please log in to continue.
            </span>
          </div>
        )}

        {/* Card Container */}
        <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl dark:shadow-2xl backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500"></div>

          {/* Header */}
          <div className="text-center space-y-2 mb-6">
            <div className="w-16 h-16 mx-auto flex items-center justify-center filter drop-shadow-[0_4px_12px_rgba(128,53,245,0.28)]">
              <img src={iconSvg} alt="SentinMail Icon" className="w-16 h-16 object-contain" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-cyan-500/15 border border-cyan-500/30 text-cyan-800 dark:text-cyan-300">
              <Shield className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              Threat Analyst Workspace
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Log In to SentinMail
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
              Sign in to access your threat analysis dashboard, case investigations, and forensic reporting tools.
            </p>
          </div>

          {/* 1-Click Analyst Demo Credentials Card */}
          <div className="bg-slate-50 dark:bg-slate-950/80 border border-cyan-200 dark:border-cyan-900/50 rounded-xl p-4 mb-6 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1.5 font-semibold text-cyan-800 dark:text-cyan-300">
                <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span>Instant 1-Click Analyst Demo</span>
              </div>
              <span className="text-xs font-mono uppercase bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-400 px-2 py-0.5 rounded border border-cyan-300 dark:border-cyan-800/60 font-semibold">
                Analyst Role
              </span>
            </div>

            <button
              type="button"
              onClick={handleQuickAnalystLogin}
              disabled={submitting}
              className="w-full p-3 rounded-lg bg-white dark:bg-cyan-950/40 hover:bg-cyan-50 dark:hover:bg-cyan-900/50 border border-cyan-300 dark:border-cyan-500/30 text-slate-900 dark:text-cyan-200 font-medium transition text-left flex items-center justify-between group"
            >
              <div className="flex flex-col">
                <span className="font-bold text-xs sm:text-sm uppercase tracking-wider text-cyan-800 dark:text-cyan-200">
                  SOC Threat Analyst
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                  analyst@sentinmail.org &bull; Forensic Workspace
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-cyan-600 dark:text-cyan-400 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Error Notice */}
          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-300 dark:border-rose-500/30 text-rose-800 dark:text-rose-300 text-sm flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  required
                  placeholder="analyst@sentinmail.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 font-mono transition"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="login-password" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <span className="text-xs text-slate-500 font-mono">
                  (Demo: AnalystPassword123!)
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 font-mono transition"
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

            {/* Remember & Forgot Password */}
            <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-800 text-cyan-600 focus:ring-0"
                />
                <span>Remember session</span>
              </label>
              <a
                href="#forgot"
                onClick={(e) => {
                  e.preventDefault();
                  alert('For password resets in institutional deployments, please contact your SOC security administrator.');
                }}
                className="text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition"
              >
                Forgot key?
              </a>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 transition flex items-center justify-center gap-2 mt-2"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Log In to Forensic Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Navigation Links */}
          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800/80 text-center text-sm text-slate-600 dark:text-slate-400 space-y-2.5">
            <div>
              Don&apos;t have an account yet?{' '}
              <a
                href="/signup"
                onClick={(e) => handleLink(e, onNavigateSignup)}
                className="text-cyan-700 dark:text-cyan-400 font-bold hover:text-cyan-600 dark:hover:text-cyan-300 underline underline-offset-2 transition"
              >
                Sign Up
              </a>
            </div>

            {onNavigateAdmin && (
              <div className="pt-1">
                Are you a System Administrator?{' '}
                <a
                  href="/admin-login"
                  onClick={(e) => handleLink(e, onNavigateAdmin)}
                  className="text-amber-700 dark:text-amber-400 font-semibold hover:text-amber-600 dark:hover:text-amber-300 underline underline-offset-2 transition"
                >
                  Administrator Console &rarr;
                </a>
              </div>
            )}

            {onNavigateTerms && (
              <div className="text-xs text-slate-500 pt-1">
                Platform usage is governed by the{' '}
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

        {/* Security Notice */}
        <div className="text-center text-xs text-slate-500 flex items-center justify-center gap-2 font-mono">
          <Terminal className="w-4 h-4 text-slate-400 dark:text-slate-600" />
          <span>JWT Bearer Auth &bull; Bcrypt Salted Hashes</span>
        </div>
      </div>
    </div>
  );
}

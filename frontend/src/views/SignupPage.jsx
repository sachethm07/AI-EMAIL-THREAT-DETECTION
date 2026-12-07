import React, { useState } from 'react';
import {
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import iconSvg from '../assets/sentinmail-icon.svg';

export default function SignupPage({
  draft,
  onDraftChange,
  onNavigateLogin,
  onNavigateHome,
  onNavigateTerms,
  onSignupSuccess,
}) {
  const { register } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const { name, email, role, password, confirmPassword, agreeTerms } = draft;

  const updateField = (field, value) => {
    if (error) setError(null);
    onDraftChange((prev) => ({ ...prev, [field]: value }));
  };

  const handleLink = (e, fn) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (fn) fn();
  };

  // Password validation checks
  const isLengthValid = password.length >= 8;
  const hasNumberOrSymbol = /[0-9!@#$%^&*(),.?":{}|<>]/.test(password);
  const isMatch = password.length > 0 && password === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter your full name or analyst identity.');
      return;
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify your confirmation password.');
      return;
    }

    if (!agreeTerms) {
      setError('You must read and agree to the Terms and Conditions before creating an account.');
      const cb = document.getElementById('terms-agreement-checkbox');
      if (cb) cb.focus();
      return;
    }

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password, role, true, '2026-11-v1');
      if (onSignupSuccess) {
        onSignupSuccess();
      }
    } catch (err) {
      setError(err.message || 'Registration failed. The email address may already be registered or invalid.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-14rem)] flex flex-col justify-center items-center py-6 px-4 sm:px-6">
      <div className="w-full max-w-lg space-y-5">
        {/* Back Link */}
        <a
          href="/"
          onClick={(e) => handleLink(e, onNavigateHome)}
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </a>

        {/* Card Container */}
        <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl dark:shadow-2xl backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500"></div>

          {/* Header */}
          <div className="text-center space-y-2 mb-6">
            <div className="w-16 h-16 mx-auto flex items-center justify-center filter drop-shadow-[0_4px_12px_rgba(128,53,245,0.28)]">
              <img src={iconSvg} alt="SentinMail Icon" className="w-16 h-16 object-contain" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Create Analyst Account
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
              Register for the SentinMail email threat detection and forensic intelligence platform.
            </p>
          </div>

          {/* Error Notice */}
          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-300 dark:border-rose-500/30 text-rose-800 dark:text-rose-300 text-sm flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4 text-sm">
            {/* Full Name */}
            <div>
              <label htmlFor="signup-name" className="block text-slate-700 dark:text-slate-300 font-medium mb-1.5 text-sm">
                Full Name / Analyst Identity
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="signup-name"
                  type="text"
                  required
                  placeholder="e.g. Alex Rivera (SOC Lead)"
                  value={name}
                  onChange={(e) => updateField('name', e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label htmlFor="signup-email" className="block text-slate-700 dark:text-slate-300 font-medium mb-1.5 text-sm">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="signup-email"
                  type="email"
                  required
                  placeholder="name@university.edu or analyst@company.org"
                  value={email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 font-mono transition"
                />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Must be a valid email format (e.g. .org, .edu, .com).
              </p>
            </div>

            {/* Role Selection Cards */}
            <div>
              <span className="block text-slate-700 dark:text-slate-300 font-medium mb-1.5 text-sm">
                Select Platform Role / Permission Tier
              </span>
              <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Account Role">
                <button
                  type="button"
                  role="radio"
                  aria-checked={role === 'analyst'}
                  onClick={() => updateField('role', 'analyst')}
                  className={`p-3.5 rounded-xl border cursor-pointer transition flex flex-col justify-between text-left ${
                    role === 'analyst'
                      ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-900 dark:text-cyan-300'
                      : 'border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="font-bold text-slate-900 dark:text-slate-200 text-sm">Threat Analyst</span>
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      role === 'analyst' ? 'border-cyan-500 bg-cyan-500' : 'border-slate-400 dark:border-slate-600'
                    }`}>
                      {role === 'analyst' && <Check className="w-2.5 h-2.5 text-slate-950 font-bold" />}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Full analysis: submit emails, view ML scores, inspect IoCs, and generate reports.
                  </p>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={role === 'viewer'}
                  onClick={() => updateField('role', 'viewer')}
                  className={`p-3.5 rounded-xl border cursor-pointer transition flex flex-col justify-between text-left ${
                    role === 'viewer'
                      ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-900 dark:text-cyan-300'
                      : 'border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="font-bold text-slate-900 dark:text-slate-200 text-sm">Forensic Auditor</span>
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      role === 'viewer' ? 'border-cyan-500 bg-cyan-500' : 'border-slate-400 dark:border-slate-600'
                    }`}>
                      {role === 'viewer' && <Check className="w-2.5 h-2.5 text-slate-950 font-bold" />}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Read-only access: review cases, telemetry graphs, and verify evidence integrity.
                  </p>
                </button>
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="signup-password" className="block text-slate-700 dark:text-slate-300 font-medium mb-1.5 text-sm">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => updateField('password', e.target.value)}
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

              {password.length > 0 && (
                <div className="flex items-center gap-3 mt-1.5 text-xs">
                  <span className={`flex items-center gap-1 ${isLengthValid ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" /> 8+ Characters
                  </span>
                  <span className={`flex items-center gap-1 ${hasNumberOrSymbol ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Number or Symbol
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="signup-confirm-password" className="text-slate-700 dark:text-slate-300 font-medium text-sm">
                  Confirm Password
                </label>
                {confirmPassword.length > 0 && (
                  <span className={`text-xs font-semibold ${isMatch ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                    {isMatch ? '✓ Passwords match' : '⚠ Passwords do not match'}
                  </span>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="signup-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                  className={`w-full bg-slate-50 dark:bg-slate-950 border rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-1 font-mono transition ${
                    confirmPassword.length > 0 && !isMatch
                      ? 'border-amber-500/70 focus:border-amber-500 focus:ring-amber-500'
                      : 'border-slate-300 dark:border-slate-800 focus:border-cyan-500 focus:ring-cyan-500'
                  }`}
                />
              </div>
            </div>

            {/* Required Unchecked Terms and Conditions Checkbox */}
            <div className="pt-2 pb-1 border-t border-slate-200 dark:border-slate-800/60">
              <label
                htmlFor="terms-agreement-checkbox"
                className="flex items-start gap-2.5 cursor-pointer text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed select-none"
              >
                <input
                  id="terms-agreement-checkbox"
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => updateField('agreeTerms', e.target.checked)}
                  required
                  aria-required="true"
                  className="mt-1 w-4 h-4 rounded bg-white dark:bg-slate-950 border-slate-400 dark:border-slate-700 text-cyan-600 focus:ring-2 focus:ring-cyan-500/50 focus:outline-none shrink-0 transition cursor-pointer"
                />
                <span>
                  I have read and agree to the{' '}
                  <a
                    href="/terms"
                    onClick={(e) => handleLink(e, onNavigateTerms)}
                    className="text-cyan-700 dark:text-cyan-400 hover:text-cyan-600 dark:hover:text-cyan-300 underline underline-offset-2 font-semibold transition focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400 rounded px-0.5"
                    title="Review the SentinMail Terms and Conditions without losing your form entries"
                  >
                    Terms and Conditions
                  </a>
                  , including authorized email submission and decision-support scoring limits.
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 transition flex items-center justify-center gap-2 mt-4"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Sign Up &amp; Enter Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Navigation to Log In */}
          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800/80 text-center text-sm text-slate-600 dark:text-slate-400">
            Already have an account?{' '}
            <a
              href="/login"
              onClick={(e) => handleLink(e, onNavigateLogin)}
              className="text-cyan-700 dark:text-cyan-400 font-bold hover:text-cyan-600 dark:hover:text-cyan-300 underline underline-offset-2 transition"
            >
              Log In
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

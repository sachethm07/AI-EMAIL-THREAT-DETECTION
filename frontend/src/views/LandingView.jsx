import React from 'react';
import {
  ShieldCheck,
  MailSearch,
  Globe,
  Fingerprint,
  Link2,
  Paperclip,
  Lock,
  LogIn,
  UserPlus,
  KeyRound,
  ArrowRight,
  FileText,
  Scale,
  CheckCircle2,
  Cpu,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import logoDarkSvg from '../assets/sentinmail-logo-dark.svg';
import logoLightSvg from '../assets/sentinmail-logo.svg';

export default function LandingView({ onNavigateLogin, onNavigateSignup, onNavigateAdmin, onNavigateTerms }) {
  const { isDark } = useTheme();

  const handleLinkClick = (e, fn) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (fn) fn();
  };

  const capabilities = [
    {
      icon: MailSearch,
      title: 'In-Memory RFC 5322 Parsing',
      desc: 'Dissects pasted message source or uploaded .eml/.msg/.txt files strictly in memory without opening attachments or running embedded scripts.',
      badge: 'Zero-Execution',
      accent: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/25',
    },
    {
      icon: Cpu,
      title: 'Explainable 0–100 Scoring',
      desc: 'Combines calibrated TF-IDF machine learning and six psychological deception lexicons with deterministic header, URL, attachment, and IoC signals.',
      badge: '7 Traceable Factors',
      accent: 'text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/25',
    },
    {
      icon: Lock,
      title: 'Header & Auth Alignment Audit',
      desc: 'Evaluates SPF, DKIM, and DMARC headers alongside Reply-To, Return-Path, and display-name brand spoofing indicators.',
      badge: 'SPF / DKIM / DMARC',
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    },
    {
      icon: Link2,
      title: 'URL & Typosquatting Forensics',
      desc: 'Inspects plain-text and HTML anchor links for brand impersonation similarity, punycode look-alikes, URL shorteners, IPv4 hosts, and risky TLDs.',
      badge: 'Lexical Inspection',
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/25',
    },
    {
      icon: Paperclip,
      title: 'Metadata-Only Attachment Checks',
      desc: 'Computes SHA-256 and MD5 digests and flags executable extensions, double-extension disguises, and MIME mismatches without detonation.',
      badge: 'SHA-256 & MD5',
      accent: 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/25',
    },
    {
      icon: Globe,
      title: 'Relay Map & Evidence Hash Chain',
      desc: 'Plots public Received hops on an interactive Leaflet map with uncertainty context and links all case artifacts in a verifiable SHA-256 chain.',
      badge: 'Tamper-Evident',
      accent: 'text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/25',
    },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Submit Message Artifact',
      desc: 'Authenticate as an analyst to paste raw RFC 5322 email headers/body, upload an .eml file, or evaluate built-in threat scenarios.',
    },
    {
      step: '02',
      title: 'Review Multi-Factor Evidence',
      desc: 'Examine the 0–100 risk score breakdown, authentication alignment, flagged URLs, metadata-only attachment hashes, and relay hop map.',
    },
    {
      step: '03',
      title: 'Verify Chain & Export Dossier',
      desc: 'Run live SHA-256 chain verification to confirm integrity and export printable HTML reports, structured JSON, or original .eml artifacts.',
    },
  ];

  return (
    <div className="space-y-12 pb-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-white/95 dark:bg-[#130e23]/95 border border-slate-200 dark:border-[#2b204e] shadow-xl dark:shadow-2xl dark:shadow-violet-950/30 p-7 sm:p-10 lg:p-12">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-600 via-cyan-500 to-emerald-500" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-violet-100 dark:bg-violet-500/15 border border-violet-300 dark:border-violet-500/30 text-violet-900 dark:text-violet-200 text-xs font-mono font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              Email Threat Detection &amp; Forensic Intelligence
            </div>

            <div className="space-y-3">
              <img
                src={isDark ? logoDarkSvg : logoLightSvg}
                alt="SentinMail"
                className="h-11 sm:h-12 w-auto object-contain"
              />
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                Investigate Suspicious Emails with Transparent, Explainable Forensics
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-violet-100/85 leading-relaxed max-w-2xl">
                SentinMail is an interactive decision-support workbench that unifies machine-learning threat classification,
                RFC 5322 header inspection, URL and attachment metadata auditing, approximate mail-relay geolocation,
                and SHA-256 hash-chained evidence verification in one secure workspace.
              </p>
            </div>

            {/* Primary Calls to Action */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="/login"
                onClick={(e) => handleLinkClick(e, onNavigateLogin)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/25 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <LogIn className="w-4 h-4" />
                <span>Log In</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="/signup"
                onClick={(e) => handleLinkClick(e, onNavigateSignup)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm shadow-lg shadow-violet-600/25 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <UserPlus className="w-4 h-4" />
                <span>Sign Up</span>
              </a>

              <a
                href="/admin-login"
                onClick={(e) => handleLinkClick(e, onNavigateAdmin)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-950/50 text-amber-900 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/50 font-semibold text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <KeyRound className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Admin Portal</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-violet-300/80 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Zero-execution MIME inspection
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Role-separated Analyst &amp; Admin access
              </span>
              <a
                href="/terms"
                onClick={(e) => handleLinkClick(e, onNavigateTerms)}
                className="inline-flex items-center gap-1 text-cyan-700 dark:text-cyan-400 hover:underline font-semibold"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Terms &amp; Conditions</span>
              </a>
            </div>
          </div>

          {/* Right Summary Card */}
          <div className="lg:col-span-5 bg-slate-50/90 dark:bg-[#0d0919]/90 border border-slate-200 dark:border-[#2b204e] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#231a3f] pb-3">
              <div className="flex items-center gap-2">
                <Fingerprint className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Multi-Factor Forensic Rubric
                </span>
              </div>
              <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30 font-bold">
                0–100 Scale
              </span>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm font-mono">
              {[
                ['AI Text Classification (TF-IDF)', '20 pts'],
                ['Authentication (SPF / DKIM / DMARC)', '20 pts'],
                ['Header & Spoofing Anomalies', '15 pts'],
                ['URL & Typosquatting Heuristics', '15 pts'],
                ['NLP Social-Engineering Cues', '10 pts'],
                ['Attachment Metadata Risk', '10 pts'],
                ['Threat-Intel IoC Correlation', '10 pts'],
              ].map(([label, pts]) => (
                <div
                  key={label}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-[#150f29] border border-slate-200 dark:border-[#261d46]"
                >
                  <span className="text-slate-700 dark:text-violet-100">{label}</span>
                  <span className="font-bold text-cyan-700 dark:text-cyan-400">{pts}</span>
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-500 dark:text-violet-300/75 leading-relaxed">
              Protected workspace views (Live Dashboard, Email Analyzer, Investigations, and Threat Intel) require sign-in.
              Automated scores and relay context support—but never replace—qualified analyst review.
            </p>
          </div>
        </div>
      </section>

      {/* Core Capabilities Grid */}
      <section className="space-y-5" aria-labelledby="capabilities-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 id="capabilities-heading" className="text-2xl font-bold text-slate-900 dark:text-white">
              Core Threat Analysis &amp; Forensic Capabilities
            </h2>
            <p className="text-sm text-slate-600 dark:text-violet-200/80">
              Every investigation pairs automated detection signals with inspectable evidence records.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="bg-white/95 dark:bg-[#130e23]/95 border border-slate-200 dark:border-[#2b204e] rounded-2xl p-5 shadow-sm hover:border-violet-500/45 transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-xl border ${cap.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-[#1c1438] text-slate-700 dark:text-violet-200 border border-slate-200 dark:border-[#2b204e]">
                    {cap.badge}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{cap.title}</h3>
                <p className="text-sm text-slate-600 dark:text-violet-200/80 leading-relaxed">{cap.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workflow & Bottom CTA */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white/95 dark:bg-[#130e23]/95 border border-slate-200 dark:border-[#2b204e] rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">How SentinMail Works</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {workflowSteps.map((item) => (
              <div
                key={item.step}
                className="p-4 rounded-xl bg-slate-50 dark:bg-[#0e0a1c] border border-slate-200 dark:border-[#261d46] space-y-2"
              >
                <span className="text-xs font-mono font-extrabold text-cyan-700 dark:text-cyan-400">
                  STEP {item.step}
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-violet-200/80 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-gradient-to-br from-violet-600 to-indigo-700 dark:from-[#261754] dark:to-[#130e28] border border-violet-500/40 rounded-2xl p-6 sm:p-7 text-white flex flex-col justify-between space-y-5 shadow-lg">
          <div className="space-y-2">
            <h2 className="text-xl font-bold">Ready to Inspect Suspicious Mail?</h2>
            <p className="text-sm text-violet-100/90 leading-relaxed">
              Sign in with your analyst credentials or create a new account to access the protected forensic dashboard.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
            <a
              href="/login"
              onClick={(e) => handleLinkClick(e, onNavigateLogin)}
              className="w-full py-2.5 px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-sm text-center transition inline-flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Log In to Workspace</span>
            </a>
            <a
              href="/signup"
              onClick={(e) => handleLinkClick(e, onNavigateSignup)}
              className="w-full py-2.5 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-sm text-center transition inline-flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Analyst Account</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

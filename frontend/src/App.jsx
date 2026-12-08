import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import LandingView from './views/LandingView';
import DashboardView from './views/DashboardView';
import SubmitView from './views/SubmitView';
import CaseDetailView from './views/CaseDetailView';
import ReportView from './views/ReportView';
import CasesView from './views/CasesView';
import IntelView from './views/IntelView';
import LoginPage from './views/LoginPage';
import AdminLoginPage from './views/AdminLoginPage';
import AdminDashboardView from './views/AdminDashboardView';
import UnauthorizedAdminView from './views/UnauthorizedAdminView';
import SignupPage from './views/SignupPage';
import TermsView from './views/TermsView';
import CryptoBackground from './components/CryptoBackground';
import iconSvg from './assets/sentinmail-icon.svg';

const INITIAL_SIGNUP_DRAFT = {
  name: '',
  email: '',
  role: 'analyst',
  password: '',
  confirmPassword: '',
  agreeTerms: false,
};

function sanitizeRedirectTarget(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return null;
  if (
    trimmed === '/dashboard' ||
    trimmed === '/analyze' ||
    trimmed === '/cases' ||
    trimmed === '/intel' ||
    trimmed === '/admin/dashboard' ||
    /^\/cases\/[^/]+(\/report)?$/.test(trimmed)
  ) {
    return trimmed;
  }
  return null;
}

function normalizePathname(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

function parseRoute(pathname, search = '') {
  const path = normalizePathname(pathname);
  const params = new URLSearchParams(search || '');
  const redirectTo = sanitizeRedirectTarget(params.get('redirect'));

  if (path === '/') {
    return { view: 'landing', path: '/', protected: false, redirectTo: null };
  }
  if (path === '/login') {
    return { view: 'login', path: '/login', protected: false, redirectTo };
  }
  if (path === '/admin') {
    return { view: 'admin_login', path: '/admin', protected: false, adminRoute: true, redirectTo };
  }
  if (path === '/admin/dashboard') {
    return { view: 'admin_dashboard', path: '/admin/dashboard', protected: true, adminRoute: true, redirectTo: null };
  }
  if (path === '/signup') {
    return { view: 'signup', path: '/signup', protected: false, redirectTo };
  }
  if (path === '/terms') {
    return { view: 'terms', path: '/terms', protected: false, redirectTo: null };
  }
  if (path === '/dashboard') {
    return { view: 'dashboard', path: '/dashboard', protected: true, redirectTo: null };
  }
  if (path === '/analyze') {
    return { view: 'analyze', path: '/analyze', protected: true, redirectTo: null };
  }
  if (path === '/cases') {
    return { view: 'cases', path: '/cases', protected: true, redirectTo: null };
  }
  if (path === '/intel') {
    return { view: 'intel', path: '/intel', protected: true, redirectTo: null };
  }

  const reportMatch = path.match(/^\/cases\/([^/]+)\/report$/);
  if (reportMatch) {
    return {
      view: 'report',
      path,
      caseId: decodeURIComponent(reportMatch[1]),
      protected: true,
      redirectTo: null,
    };
  }

  const caseMatch = path.match(/^\/cases\/([^/]+)$/);
  if (caseMatch) {
    return {
      view: 'case_detail',
      path,
      caseId: decodeURIComponent(caseMatch[1]),
      protected: true,
      redirectTo: null,
    };
  }

  return { view: 'unknown', path, protected: false, redirectTo: null };
}

function buildUrlWithRedirect(basePath, redirectTarget) {
  if (!redirectTarget) return basePath;
  return `${basePath}?redirect=${encodeURIComponent(redirectTarget)}`;
}

function MainApp() {
  const { user, loading } = useAuth();
  const [route, setRoute] = useState(() =>
    parseRoute(window.location.pathname, window.location.search)
  );
  const [previousPath, setPreviousPath] = useState('/');
  const [redirectNotice, setRedirectNotice] = useState(null);
  const [signupDraft, setSignupDraft] = useState(INITIAL_SIGNUP_DRAFT);

  const navigateTo = useCallback(
    (target, { replace = false, notice = null } = {}) => {
      const targetStr = String(target || '/');
      const [rawPath, rawSearch] = targetStr.split('?');
      const fullPath = normalizePathname(rawPath);
      const searchStr = rawSearch ? `?${rawSearch}` : '';
      const nextUrl = `${fullPath}${searchStr}`;
      const currentFull = `${window.location.pathname}${window.location.search}`;

      if (nextUrl !== currentFull) {
        if (!replace) {
          setPreviousPath(normalizePathname(window.location.pathname));
          window.history.pushState({}, '', nextUrl);
        } else {
          window.history.replaceState({}, '', nextUrl);
        }
      }

      if (notice !== undefined) {
        setRedirectNotice(notice);
      }

      setRoute(parseRoute(fullPath, searchStr));
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    []
  );

  // Sync with browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseRoute(window.location.pathname, window.location.search));
      setRedirectNotice(null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Dynamically apply noindex,nofollow on admin pages without blocking direct access
  useEffect(() => {
    const existing = document.querySelector('meta[name="robots"]');
    if (route.adminRoute) {
      if (existing) {
        existing.setAttribute('content', 'noindex, nofollow');
      } else {
        const meta = document.createElement('meta');
        meta.name = 'robots';
        meta.content = 'noindex, nofollow';
        document.head.appendChild(meta);
      }
    } else if (existing) {
      existing.remove();
    }
  }, [route.adminRoute]);

  // Enforce route guards once initial session bootstrap finishes
  useEffect(() => {
    if (loading) return;

    if (!user) {
      if (route.view === 'admin_dashboard') {
        const dest = buildUrlWithRedirect('/admin', '/admin/dashboard');
        setPreviousPath('/admin/dashboard');
        window.history.replaceState({}, '', dest);
        setRedirectNotice('/admin/dashboard');
        setRoute(parseRoute('/admin', `?redirect=${encodeURIComponent('/admin/dashboard')}`));
      } else if (route.protected) {
        const dest = buildUrlWithRedirect('/login', route.path);
        setPreviousPath(route.path);
        window.history.replaceState({}, '', dest);
        setRedirectNotice(route.path);
        setRoute(parseRoute('/login', `?redirect=${encodeURIComponent(route.path)}`));
      } else if (route.view === 'unknown') {
        window.history.replaceState({}, '', '/');
        setRoute(parseRoute('/', ''));
      }
      return;
    }

    // Authenticated user routing rules
    if (route.view === 'admin_login') {
      if (user.role === 'admin') {
        const adminDest = route.redirectTo || '/admin/dashboard';
        window.history.replaceState({}, '', adminDest);
        setRedirectNotice(null);
        setRoute(parseRoute(adminDest, ''));
      }
      // Non-admin visiting /admin remains on route so UnauthorizedAdminView is shown
      return;
    }

    if (
      route.view === 'landing' ||
      route.view === 'login' ||
      route.view === 'signup' ||
      route.view === 'unknown'
    ) {
      const requested = route.redirectTo;
      const safeDest =
        requested === '/admin/dashboard' && user.role !== 'admin'
          ? '/dashboard'
          : requested || '/dashboard';
      window.history.replaceState({}, '', safeDest);
      setRedirectNotice(null);
      setRoute(parseRoute(safeDest, ''));
    }
  }, [loading, user, route]);

  const handleSelectCase = (caseId) => {
    navigateTo(`/cases/${encodeURIComponent(caseId)}`);
  };

  const handleOpenReport = (caseId) => {
    navigateTo(`/cases/${encodeURIComponent(caseId)}/report`);
  };

  const handleAnalysisComplete = (newCaseId) => {
    navigateTo(`/cases/${encodeURIComponent(newCaseId)}`);
  };

  const handleAuthSuccess = () => {
    const destination = route.redirectTo || '/dashboard';
    setRedirectNotice(null);
    setSignupDraft(INITIAL_SIGNUP_DRAFT);
    navigateTo(destination, { replace: true, notice: null });
  };

  const handleAdminAuthSuccess = () => {
    const destination = route.redirectTo || '/admin/dashboard';
    setRedirectNotice(null);
    setSignupDraft(INITIAL_SIGNUP_DRAFT);
    navigateTo(destination, { replace: true, notice: null });
  };

  const handleLogout = () => {
    setRedirectNotice(null);
    setSignupDraft(INITIAL_SIGNUP_DRAFT);
    navigateTo('/', { replace: true, notice: null });
  };

  const handleFooterLink = (e, path) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigateTo(path);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)] flex flex-col items-center justify-center space-y-3">
        <div className="w-10 h-10 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
        <div className="text-xs font-mono text-violet-500 dark:text-violet-300/70 tracking-wider uppercase">
          Initializing SentinMail Engine...
        </div>
      </div>
    );
  }

  const effectiveRedirectTarget = route.redirectTo;
  const effectiveRedirectNotice = redirectNotice || route.redirectTo;
  const returnedFromSignup = previousPath === '/signup';

  return (
    <div className="relative min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)] flex flex-col selection:bg-violet-500/30 selection:text-violet-200 transition-colors duration-200 overflow-x-hidden">
      {/* Animated Cryptographic Cyber Background */}
      <CryptoBackground />

      <Navbar
        currentView={route.view}
        navigateTo={(path) => navigateTo(path, { notice: null })}
        onSelectCase={handleSelectCase}
        onLogout={handleLogout}
      />

      {/* Main View Container */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!user && route.view === 'landing' && (
          <LandingView
            onNavigateLogin={() => navigateTo('/login', { notice: null })}
            onNavigateSignup={() => navigateTo('/signup', { notice: null })}
            onNavigateTerms={() => navigateTo('/terms')}
          />
        )}

        {!user && route.view === 'login' && (
          <LoginPage
            onNavigateSignup={() =>
              navigateTo(buildUrlWithRedirect('/signup', effectiveRedirectTarget), {
                notice: redirectNotice,
              })
            }
            onNavigateHome={() => navigateTo('/', { notice: null })}
            onNavigateTerms={() => navigateTo('/terms')}
            onLoginSuccess={handleAuthSuccess}
            redirectNotice={effectiveRedirectNotice}
          />
        )}

        {!user && route.view === 'admin_login' && (
          <AdminLoginPage
            onNavigateHome={() => navigateTo('/', { notice: null })}
            onNavigateTerms={() => navigateTo('/terms')}
            onLoginSuccess={handleAdminAuthSuccess}
            redirectNotice={effectiveRedirectNotice}
          />
        )}

        {user && (route.view === 'admin_login' || route.view === 'admin_dashboard') && (
          user.role === 'admin' ? (
            <AdminDashboardView
              onNavigateDashboard={() => navigateTo('/dashboard')}
              onNavigateIntel={() => navigateTo('/intel')}
            />
          ) : (
            <UnauthorizedAdminView
              userRole={user.role}
              onNavigateDashboard={() => navigateTo('/dashboard')}
            />
          )
        )}

        {!user && route.view === 'signup' && (
          <SignupPage
            draft={signupDraft}
            onDraftChange={setSignupDraft}
            onNavigateLogin={() =>
              navigateTo(buildUrlWithRedirect('/login', effectiveRedirectTarget), {
                notice: redirectNotice,
              })
            }
            onNavigateHome={() => navigateTo('/', { notice: null })}
            onNavigateTerms={() => navigateTo('/terms')}
            onSignupSuccess={handleAuthSuccess}
          />
        )}

        {route.view === 'terms' && (
          <TermsView
            onNavigateBack={() => {
              if (!user && returnedFromSignup) {
                navigateTo(buildUrlWithRedirect('/signup', effectiveRedirectTarget));
              } else if (user) {
                navigateTo(previousPath && previousPath !== '/terms' ? previousPath : '/dashboard');
              } else {
                navigateTo(previousPath && previousPath !== '/terms' ? previousPath : '/');
              }
            }}
            onNavigateSignup={() =>
              navigateTo(buildUrlWithRedirect('/signup', effectiveRedirectTarget))
            }
            isFromSignup={!user && returnedFromSignup}
            isAuthenticated={Boolean(user)}
          />
        )}

        {user && route.view === 'dashboard' && (
          <DashboardView
            onSelectCase={handleSelectCase}
            onNavigateSubmit={() => navigateTo('/analyze')}
          />
        )}

        {user && route.view === 'analyze' && (
          <SubmitView onAnalysisComplete={handleAnalysisComplete} />
        )}

        {user && route.view === 'cases' && (
          <CasesView onSelectCase={handleSelectCase} />
        )}

        {user && route.view === 'intel' && <IntelView />}

        {user && route.view === 'case_detail' && (
          <CaseDetailView
            caseId={route.caseId}
            onBack={() => navigateTo('/dashboard')}
            onOpenReport={handleOpenReport}
          />
        )}

        {user && route.view === 'report' && (
          <ReportView
            caseId={route.caseId}
            onBack={() => navigateTo(`/cases/${encodeURIComponent(route.caseId)}`)}
          />
        )}
      </main>

      {/* Global Forensic Notice Footer */}
      <footer className="relative z-10 border-t border-slate-200 dark:border-[#231a3f] bg-slate-50/90 dark:bg-[#0c0915]/95 py-6 text-xs text-slate-500 dark:text-violet-300/60 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <img src={iconSvg} alt="SentinMail" className="w-4 h-4 object-contain" />
              <span className="font-semibold text-slate-700 dark:text-violet-200">
                SentinMail Decision-Support Platform
              </span>
              <span>&bull;</span>
              <span className="text-slate-500 dark:text-violet-300/70">
                AI Threat Detection &amp; Forensic Geolocation
              </span>
            </div>

            {/* Footer Navigation & Legal Links */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs">
              {!user ? (
                <>
                  <a
                    href="/"
                    onClick={(e) => handleFooterLink(e, '/')}
                    className="text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded px-1"
                  >
                    Home
                  </a>
                  <span className="text-slate-300 dark:text-slate-700 select-none">&bull;</span>
                  <a
                    href="/login"
                    onClick={(e) => handleFooterLink(e, '/login')}
                    className="text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded px-1"
                  >
                    Log In
                  </a>
                  <span className="text-slate-300 dark:text-slate-700 select-none">&bull;</span>
                  <a
                    href="/signup"
                    onClick={(e) => handleFooterLink(e, '/signup')}
                    className="text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded px-1"
                  >
                    Sign Up
                  </a>
                  <span className="text-slate-300 dark:text-slate-700 select-none">&bull;</span>
                </>
              ) : (
                <>
                  <a
                    href="/intel"
                    onClick={(e) => handleFooterLink(e, '/intel')}
                    className="text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded px-1"
                  >
                    Intelligence Engine
                  </a>
                  <span className="text-slate-300 dark:text-slate-700 select-none">&bull;</span>
                </>
              )}

              <a
                href="/terms"
                onClick={(e) => handleFooterLink(e, '/terms')}
                className="text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 dark:hover:text-cyan-300 font-semibold underline underline-offset-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded px-1"
                title="Review SentinMail Platform Terms & Conditions"
              >
                Terms &amp; Conditions
              </a>

              <span className="text-slate-300 dark:text-slate-700 select-none">&bull;</span>

              <span
                className="text-slate-400 dark:text-slate-500 cursor-help text-[11px]"
                title="Placeholder: Separate Privacy Policy must be supplied prior to public launch"
              >
                Privacy Policy{' '}
                <span className="font-mono text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                  [To be supplied separately]
                </span>
              </span>
            </div>
          </div>

          <div className="border-t border-slate-200/80 dark:border-slate-800/80 pt-3 flex flex-col md:flex-row items-center justify-between gap-2 text-[11px] text-slate-400 dark:text-violet-300/50">
            <p className="max-w-2xl">
              This platform is an investigative decision-support system. Geolocation and threat
              scores indicate contextual network anomalies and should not be treated as conclusive
              attribution without corroborating investigation.
            </p>
            <div className="shrink-0 font-mono text-[10px]">
              Terms Version:{' '}
              <span className="text-slate-600 dark:text-slate-300 font-semibold">2026-11-v1</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}

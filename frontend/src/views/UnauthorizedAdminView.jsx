import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function UnauthorizedAdminView({ userRole, onNavigateDashboard }) {
  return (
    <div className="min-h-[calc(100vh-16rem)] flex items-center justify-center px-4 py-10">
      <div
        role="alert"
        className="max-w-md w-full bg-white/95 dark:bg-[#130e23]/95 border border-rose-300 dark:border-rose-800/60 rounded-2xl p-8 shadow-xl text-center space-y-5"
      >
        <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center">
          <ShieldAlert className="w-8 h-8 text-rose-600 dark:text-rose-400" />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            HTTP 403 // Unauthorized Access
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Administrator Access Required
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Your signed-in account has the <span className="font-mono font-semibold">{userRole || 'standard'}</span> role,
            which is not permitted to access administrator governance views.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateDashboard}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Workspace Dashboard
        </button>
      </div>
    </div>
  );
}

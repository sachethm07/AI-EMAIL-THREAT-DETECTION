import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  Database,
  Radio,
  Bell,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  UserCog,
  Ban,
  Unlock,
  FileSearch,
  Activity,
} from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboardView({ onNavigateDashboard, onNavigateIntel }) {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busyEmail, setBusyEmail] = useState(null);

  const loadAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, usr, aud] = await Promise.all([
        api.getAdminOverview(),
        api.getUsers(),
        api.getAuditLogs(30),
      ]);
      setOverview(ov);
      setUsersList(usr || []);
      setAuditLogs(aud?.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load administrator console telemetry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleRoleChange = async (email, newRole) => {
    setBusyEmail(email);
    setNotice(null);
    setError(null);
    try {
      await api.updateUserRole(email, newRole);
      setNotice(`Updated role for ${email} to "${newRole}".`);
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Failed to update user role.');
    } finally {
      setBusyEmail(null);
    }
  };

  const handleToggleDisable = async (email, currentlyDisabled) => {
    setBusyEmail(email);
    setNotice(null);
    setError(null);
    try {
      await api.updateUserStatus(email, !currentlyDisabled);
      setNotice(`${!currentlyDisabled ? 'Disabled' : 'Re-enabled'} account ${email}.`);
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Failed to update account status.');
    } finally {
      setBusyEmail(null);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="bg-white/95 dark:bg-[#130e23]/95 border border-rose-200 dark:border-rose-900/40 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-mono font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            Protected Administrator Console
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Platform Governance &amp; Access Control
          </h1>
          <p className="text-sm text-slate-600 dark:text-violet-200/80">
            Manage registered accounts, role assignments, threat-intel connectors, and security audit trails.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onNavigateDashboard}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#1a1236] hover:bg-slate-200 dark:hover:bg-[#231847] text-slate-800 dark:text-violet-100 border border-slate-200 dark:border-[#2b204e] text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Activity className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            SOC Dashboard
          </button>
          <button
            type="button"
            onClick={onNavigateIntel}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#1a1236] hover:bg-slate-200 dark:hover:bg-[#231847] text-slate-800 dark:text-violet-100 border border-slate-200 dark:border-[#2b204e] text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Radio className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            IoCs &amp; Integrations
          </button>
          <button
            type="button"
            onClick={loadAdminData}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Notices */}
      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/40 text-rose-800 dark:text-rose-200 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div role="status" className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Accounts', value: overview?.total_users ?? '—', icon: Users, color: 'text-cyan-600 dark:text-cyan-400' },
          { label: 'Administrators', value: overview?.admin_users ?? '—', icon: ShieldCheck, color: 'text-rose-600 dark:text-rose-400' },
          { label: 'Forensic Cases', value: overview?.total_cases ?? '—', icon: FileSearch, color: 'text-violet-600 dark:text-violet-400' },
          { label: 'Intel IoCs', value: overview?.total_iocs ?? '—', icon: Database, color: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Unread Alerts', value: overview?.unread_alerts ?? '—', icon: Bell, color: 'text-amber-600 dark:text-amber-400' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white/95 dark:bg-[#130e23]/95 border border-slate-200 dark:border-[#2b204e] rounded-2xl p-4 shadow-sm"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-violet-300/75 font-mono uppercase">
                <span>{card.label}</span>
                <Icon className={`w-4 h-4 ${card.color}`} />
              </div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* User & Role Management */}
      <section className="bg-white/95 dark:bg-[#130e23]/95 border border-slate-200 dark:border-[#2b204e] rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-[#231a3f] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCog className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Registered Users &amp; Role Assignments
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-violet-300/70">
            {usersList.length} accounts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#0e0a1c] border-b border-slate-200 dark:border-[#231a3f] text-xs font-mono uppercase text-slate-500 dark:text-violet-300/70">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Terms</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-[#231a3f]">
              {usersList.map((u) => {
                const isSelf = u.email?.toLowerCase() === user?.email?.toLowerCase();
                return (
                  <tr key={u.email} className="hover:bg-slate-50/70 dark:hover:bg-[#191230]/60 transition">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{u.name}</div>
                      <div className="text-xs font-mono text-slate-500 dark:text-violet-300/70">{u.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Role for ${u.email}`}
                        value={u.role}
                        disabled={isSelf || busyEmail === u.email}
                        onChange={(e) => handleRoleChange(u.email, e.target.value)}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs font-mono text-slate-800 dark:text-slate-200 disabled:opacity-60"
                      >
                        <option value="viewer">viewer</option>
                        <option value="analyst">analyst</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-slate-600 dark:text-slate-400">
                      {u.terms_version || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          u.disabled
                            ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                            : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        }`}
                      >
                        {u.disabled ? 'Disabled' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {isSelf ? (
                        <span className="text-xs font-mono text-slate-400">Current Session</span>
                      ) : (
                        <button
                          type="button"
                          disabled={busyEmail === u.email}
                          onClick={() => handleToggleDisable(u.email, u.disabled)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                            u.disabled
                              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                              : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {u.disabled ? <Unlock className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                          {u.disabled ? 'Enable' : 'Disable'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Audit Trail */}
      <section className="bg-white/95 dark:bg-[#130e23]/95 border border-slate-200 dark:border-[#2b204e] rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-[#231a3f] flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Recent Security Audit Events
          </h2>
          <span className="text-xs font-mono text-slate-500 dark:text-violet-300/70">
            Latest {auditLogs.length} records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#0e0a1c] border-b border-slate-200 dark:border-[#231a3f] font-mono uppercase text-slate-500 dark:text-violet-300/70">
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4">Actor</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-[#231a3f]">
              {auditLogs.map((entry, idx) => (
                <tr key={entry.id || idx} className="hover:bg-slate-50/70 dark:hover:bg-[#191230]/60">
                  <td className="py-2 px-4 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {entry.ts ? new Date(entry.ts).toLocaleString() : '—'}
                  </td>
                  <td className="py-2 px-4 font-mono text-slate-800 dark:text-slate-200">
                    {entry.actor || '—'}
                  </td>
                  <td className="py-2 px-4">
                    <span className="px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-950/60 text-violet-800 dark:text-violet-300 font-mono font-semibold">
                      {entry.action}
                    </span>
                  </td>
                  <td className="py-2 px-4 font-mono text-slate-600 dark:text-slate-400">
                    {entry.target || '—'}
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

'use client';

import React, { useEffect, useState } from 'react';
import { Download, Lock, LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
import { CIVIC_CATEGORIES, REPORT_STATUSES, SEVERITY_LEVELS } from '@/lib/constants';
import type { AuthorityEntry, CivicCategory, CivicReport, ReportStatus, SeverityLevel } from '@/types/civic';

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [reports, setReports] = useState<CivicReport[]>([]);
  const [authorities, setAuthorities] = useState<AuthorityEntry[]>([]);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadAdminData = async () => {
    const [repRes, authRes] = await Promise.all([fetch('/api/reports'), fetch('/api/authorities')]);
    const repData = await repRes.json();
    const authData = await authRes.json();
    setReports(repData.reports ?? []);
    setAuthorities(authData.authorities ?? []);
  };

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated) {
          setAuthenticated(true);
          loadAdminData();
        }
      });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    if (!res.ok) {
      setAuthError('Invalid admin passcode. Demo passcode is in README.md.');
      return;
    }
    setAuthenticated(true);
    loadAdminData();
  };

  const handleLogout = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' });
    setAuthenticated(false);
  };

  const handlePatch = async (
    id: string,
    patch: { status?: ReportStatus; category?: CivicCategory; severity?: SeverityLevel; requiresHumanReview?: boolean }
  ) => {
    setSavingId(id);
    const res = await fetch(`/api/reports/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await loadAdminData();
      setMessage('Report updated successfully.');
      setTimeout(() => setMessage(null), 2000);
    }
    setSavingId(null);
  };

  const handleResetDemo = async () => {
    const res = await fetch('/api/demo/reset', { method: 'POST' });
    if (res.ok) {
      await loadAdminData();
      setMessage('Demo dataset restored to clean 32-report baseline.');
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const exportCsv = () => {
    const headers = ['ReportNumber', 'Category', 'Severity', 'PriorityScore', 'Area', 'Language', 'Status', 'IsDemo'];
    const rows = reports.map((r) => [
      r.reportNumber,
      `"${r.category}"`,
      r.severity,
      r.priorityScore,
      `"${r.area}"`,
      r.originalLanguage,
      `"${r.status}"`,
      r.isDemo,
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'civiccare-reports-export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="civic-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#0B1F3A]">
            <Lock className="h-5 w-5 text-teal-600" />
            <h1 className="text-xl font-bold">Admin &amp; Moderator Access</h1>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Role-based access control protects report overrides, duplicate verification, and authority directory management.
          </p>
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter admin passcode (demo: civiccare-admin-2026)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
            {authError && <p className="text-xs text-red-600">{authError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0B1F3A] py-2.5 text-sm font-semibold text-white hover:bg-[#13325c]"
            >
              Sign In as Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#0B1F3A]">Admin Moderation Console</h1>
          <p className="text-sm text-slate-600">
            Review human-flagged reports, adjust classifications, manage authorities, and export data.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {message && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
          {message}
        </div>
      )}

      {/* Reports Management Table */}
      <div className="civic-card mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Summary &amp; Area</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reports.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono font-semibold text-[#0B1F3A]">
                  {r.reportNumber}
                  {r.isDemo && <span className="ml-1 text-[10px] text-slate-400">(DEMO)</span>}
                </td>
                <td className="max-w-xs px-4 py-3">
                  <p className="truncate font-medium text-slate-800">{r.translatedDescription}</p>
                  <p className="text-[11px] text-slate-500">
                    {r.area} · Priority {r.priorityScore}/100 · Conf {Math.round(r.confidenceScore * 100)}%
                  </p>
                </td>
                <td className="px-4 py-3">
                  <select
                    aria-label={`Category for ${r.reportNumber}`}
                    disabled={savingId === r.id}
                    value={r.category}
                    onChange={(e) => handlePatch(r.id, { category: e.target.value as CivicCategory })}
                    className="rounded-lg border border-slate-300 px-2 py-1"
                  >
                    {CIVIC_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    aria-label={`Severity for ${r.reportNumber}`}
                    disabled={savingId === r.id}
                    value={r.severity}
                    onChange={(e) => handlePatch(r.id, { severity: e.target.value as SeverityLevel })}
                    className="rounded-lg border border-slate-300 px-2 py-1"
                  >
                    {SEVERITY_LEVELS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    aria-label={`Status for ${r.reportNumber}`}
                    disabled={savingId === r.id}
                    value={r.status}
                    onChange={(e) => handlePatch(r.id, { status: e.target.value as ReportStatus })}
                    className="rounded-lg border border-slate-300 px-2 py-1"
                  >
                    {REPORT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  {r.requiresHumanReview ? (
                    <button
                      type="button"
                      onClick={() => handlePatch(r.id, { requiresHumanReview: false })}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-1 font-semibold text-amber-900"
                    >
                      <ShieldAlert className="h-3 w-3" />
                      Approve
                    </button>
                  ) : (
                    <span className="text-emerald-700">Reviewed</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Verified Authority Directory */}
      <div className="civic-card mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-[#0B1F3A]">Verified Dubai Authority Directory</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {authorities.map((a) => (
            <div key={a.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <p className="font-bold text-[#0B1F3A]">{a.authorityName}</p>
              <p className="text-teal-700">{a.category}</p>
              <p className="mt-1 text-slate-600">Contact: {a.contactNumber} · Verified: {a.verifiedAt}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

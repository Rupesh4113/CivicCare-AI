'use client';

import React, { useEffect, useState } from 'react';
import { Copy, ExternalLink, Info, Search } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import type { CivicReport } from '@/types/civic';

export default function MyReportsPage() {
  const { t } = useApp();
  const [reports, setReports] = useState<CivicReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/reports')
      .then((r) => r.json())
      .then((d) => setReports(d.reports ?? []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = reports.filter(
    (r) =>
      r.reportNumber.toLowerCase().includes(query.toLowerCase()) ||
      r.category.toLowerCase().includes(query.toLowerCase()) ||
      r.area.toLowerCase().includes(query.toLowerCase()) ||
      r.translatedDescription.toLowerCase().includes(query.toLowerCase())
  );

  const copySummary = async (r: CivicReport) => {
    const text = `CivicCare Report ${r.reportNumber}\nCategory: ${r.category}\nArea: ${r.area}\nPriority: ${r.priorityLevel} (${r.priorityScore}/100)\nDescription: ${r.translatedDescription}\nRecommended Authority: ${r.recommendedAuthority?.authorityName ?? 'Dubai Municipality'} (${r.recommendedAuthority?.contactNumber ?? '800900'})`;
    await navigator.clipboard.writeText(text);
    setCopiedId(r.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const priorityBadge = (level: string) => {
    if (level === 'Critical') return 'bg-red-100 text-red-800';
    if (level === 'High') return 'bg-orange-100 text-orange-800';
    if (level === 'Medium') return 'bg-teal-100 text-teal-800';
    return 'bg-emerald-100 text-emerald-800';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#0B1F3A]">{t.nav.myReports}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track CivicCare AI triage records and official authority referral recommendations.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, area, category..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900">
        <Info className="h-4 w-4 shrink-0" />
        CivicCare AI report IDs are community triage records, distinct from official government case numbers.
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-slate-500">{t.common.loading}</p>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filtered.map((r) => (
            <div key={r.id} className="civic-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[#0B1F3A]">{r.reportNumber}</span>
                  {r.isDemo && (
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      {t.common.demoBadge}
                    </span>
                  )}
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${priorityBadge(r.priorityLevel)}`}>
                  {r.priorityLevel} ({r.priorityScore})
                </span>
              </div>

              <h3 className="mt-2 font-semibold text-[#0B1F3A]">{r.category}</h3>
              <p className="mt-1 text-sm text-slate-600">{r.originalDescription}</p>
              {r.originalLanguage !== 'en' && (
                <p className="mt-1 text-xs text-slate-500">EN: {r.translatedDescription}</p>
              )}

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                <span>Area: {r.area}</span>
                <span>Lang: {r.originalLanguage.toUpperCase()}</span>
                <span>Status: <strong className="text-slate-700">{r.status}</strong></span>
                <span>Date: {new Date(r.createdAt).toLocaleDateString()}</span>
              </div>

              {r.recommendedAuthority && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                  <span className="text-slate-700">
                    Authority: <strong>{r.recommendedAuthority.authorityName}</strong> ({r.recommendedAuthority.contactNumber})
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => copySummary(r)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Copy className="h-3 w-3" />
                      {copiedId === r.id ? 'Copied' : 'Copy'}
                    </button>
                    <a
                      href={r.recommendedAuthority.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      referrerPolicy="no-referrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 font-medium text-white hover:bg-teal-500"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Channel
                    </a>
                    <a
                      href={`tel:${r.recommendedAuthority.contactNumber.split('/')[0].trim()}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Call {r.recommendedAuthority.contactNumber}
                    </a>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

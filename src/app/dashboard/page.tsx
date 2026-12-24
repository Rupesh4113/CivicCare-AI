'use client';

import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Flame, Info, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { DubaiMap } from '@/components/DubaiMap';
import { CIVIC_CATEGORIES, DUBAI_AREAS, REPORT_STATUSES, SEVERITY_LEVELS } from '@/lib/constants';
import type { CivicReport } from '@/types/civic';

interface OverviewResponse {
  kpis: {
    totalReports: number;
    openReports: number;
    resolvedReports: number;
    referredReports: number;
    duplicateReportsIdentified: number;
    averageResolutionHours: number | null;
    validResolutionSampleSize: number;
  };
  breakdowns: {
    byCategory: { name: string; value: number }[];
    byPriority: { name: string; value: number }[];
    byLanguage: { name: string; value: number }[];
    byArea: { name: string; value: number }[];
  };
  impact: {
    verifiedOutcomes: number;
    demoRecordsCount: number;
    liveRecordsCount: number;
    estimatedResidentsBenefiting: number;
    estimatedWasteKg: number;
    estimatedWaterLiters: number;
    estimatedHazardsAddressed: number;
    methodologyNote: string;
  };
}

const COLORS = ['#0B1F3A', '#0D9488', '#10B981', '#F59E0B', '#EF4444', '#6366F1'];

export default function DashboardPage() {
  const { t } = useApp();
  const [reports, setReports] = useState<CivicReport[]>([]);
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [trends, setTrends] = useState<{ month: string; reports: number; resolved: number }[]>([]);
  const [showHeatmap, setShowHeatmap] = useState(true);

  // Filters
  const [category, setCategory] = useState('all');
  const [priority, setPriority] = useState('all');
  const [area, setArea] = useState('all');
  const [status, setStatus] = useState('all');

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (priority !== 'all') params.set('priority', priority);
    if (area !== 'all') params.set('area', area);
    if (status !== 'all') params.set('status', status);

    Promise.all([
      fetch(`/api/reports?${params.toString()}`).then((r) => r.json()),
      fetch(`/api/analytics/overview?${params.toString()}`).then((r) => r.json()),
      fetch('/api/analytics/trends').then((r) => r.json()),
    ]).then(([repData, ovData, trData]) => {
      setReports(repData.reports ?? []);
      setOverview(ovData);
      setTrends(trData.monthlyTrends ?? []);
    });
  }, [category, priority, area, status]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#0B1F3A]">{t.nav.dashboard}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time analytics, OpenStreetMap civic heatmap, and transparent community impact metrics.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowHeatmap(!showHeatmap)}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            showHeatmap ? 'bg-teal-600 text-white' : 'border border-slate-300 bg-white text-slate-700'
          }`}
        >
          <Flame className="h-4 w-4" />
          {showHeatmap ? 'Heatmap Clusters: ON' : 'Heatmap Clusters: OFF'}
        </button>
      </div>

      {/* Filters */}
      <div className="civic-card mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="all">All Categories</option>
          {CIVIC_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="all">All Priorities</option>
          {SEVERITY_LEVELS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by area"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="all">All Dubai Areas</option>
          {DUBAI_AREAS.map((a) => (
            <option key={a.name} value={a.name}>
              {a.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          {REPORT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* KPI Cards */}
      {overview && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {[
              { label: 'Total Reports', val: overview.kpis.totalReports },
              { label: 'Open Reports', val: overview.kpis.openReports },
              { label: 'Resolved', val: overview.kpis.resolvedReports },
              { label: 'Referred', val: overview.kpis.referredReports },
              { label: 'Duplicates Flagged', val: overview.kpis.duplicateReportsIdentified },
              {
                label: 'Avg Resolution',
                val:
                  overview.kpis.averageResolutionHours !== null
                    ? `${overview.kpis.averageResolutionHours}h`
                    : 'N/A',
              },
            ].map((k) => (
              <div key={k.label} className="civic-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-xs font-medium text-slate-500">{k.label}</p>
                <p className="mt-1 text-2xl font-bold text-[#0B1F3A]">{k.val}</p>
              </div>
            ))}
          </div>

          {/* Transparent Impact Provenance Banner */}
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="civic-card rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-800">
                <ShieldCheck className="h-4 w-4" />
                1. Verified Outcomes (Live)
              </div>
              <p className="mt-2 text-2xl font-bold text-emerald-950">{overview.impact.verifiedOutcomes}</p>
              <p className="mt-1 text-xs text-emerald-800">
                Live non-demo resolved reports: {overview.impact.liveRecordsCount} total live records.
              </p>
            </div>

            <div className="civic-card rounded-2xl border border-teal-200 bg-teal-50/70 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-teal-800">
                <Sparkles className="h-4 w-4" />
                2. Estimated Potential Benefits
              </div>
              <p className="mt-2 text-lg font-bold text-teal-950">
                {overview.impact.estimatedResidentsBenefiting.toLocaleString()} residents ·{' '}
                {overview.impact.estimatedWaterLiters.toLocaleString()} L water ·{' '}
                {overview.impact.estimatedWasteKg.toLocaleString()} kg waste
              </p>
              <p className="mt-1 text-xs text-teal-800">Calculated using documented heuristic assumptions.</p>
            </div>

            <div className="civic-card rounded-2xl border border-slate-200 bg-slate-100 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-700">
                <Layers className="h-4 w-4" />
                3. Demonstration Data
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">{overview.impact.demoRecordsCount}</p>
              <p className="mt-1 text-xs text-slate-600">{overview.impact.methodologyNote}</p>
            </div>
          </div>
        </>
      )}

      {/* Map */}
      <div className="civic-card mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#0B1F3A]">Dubai Civic Reports &amp; Cluster Map</h2>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Info className="h-3.5 w-3.5" /> OpenStreetMap + Leaflet
          </span>
        </div>
        <DubaiMap mode="analytics" reports={reports} showHeatmap={showHeatmap} heightClass="h-96" />
      </div>

      {/* Charts */}
      {overview && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="civic-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-base font-semibold text-[#0B1F3A]">Reports by Category</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overview.breakdowns.byCategory} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#0D9488" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="civic-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-base font-semibold text-[#0B1F3A]">Reports by Language &amp; Priority</h3>
            <div className="grid h-72 grid-cols-2 gap-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={overview.breakdowns.byLanguage} dataKey="value" nameKey="name" outerRadius={75} label>
                    {overview.breakdowns.byLanguage.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={overview.breakdowns.byPriority} dataKey="value" nameKey="name" outerRadius={75} label>
                    {overview.breakdowns.byPriority.map((_, i) => (
                      <Cell key={i} fill={COLORS[(i + 2) % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="civic-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <h3 className="mb-4 text-base font-semibold text-[#0B1F3A]">Monthly Reporting &amp; Resolution Trends</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="reports" stroke="#0B1F3A" strokeWidth={2.5} name="Reports" />
                  <Line type="monotone" dataKey="resolved" stroke="#10B981" strokeWidth={2.5} name="Resolved" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

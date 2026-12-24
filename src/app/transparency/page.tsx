'use client';

import React from 'react';
import { Cpu, Lock, Scale, ShieldAlert } from 'lucide-react';
import { useApp } from '@/components/AppProvider';

export default function TransparencyPage() {
  const { t } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-[#0B1F3A]">{t.nav.transparency}</h1>
      <p className="mt-2 text-sm text-slate-600">
        How CivicCare AI classifies reports, calculates priority, protects citizen privacy, and communicates AI limitations honestly.
      </p>

      <div className="mt-8 space-y-6">
        <section className="civic-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#0B1F3A]">
            <Cpu className="h-5 w-5 text-teal-600" />
            <h2 className="text-lg font-semibold">How the Multi-Agent AI Pipeline Works</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            CivicCare AI uses modular, open-source-first agents: Language Detection &rarr; Multilingual Normalization &rarr; Computer Vision Analysis &rarr; Issue Classification &rarr; Duplicate Detection &rarr; Priority Scoring &rarr; Official Service Routing. Each step returns structured JSON with a confidence score and human-readable reasoning.
          </p>
        </section>

        <section className="civic-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#0B1F3A]">
            <Scale className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg font-semibold">Configurable Priority Scoring Formula (0–100)</h2>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Priority Score = <strong>35%</strong> Severity + <strong>25%</strong> Public Safety Impact +{' '}
            <strong>20%</strong> Affected Community Impact + <strong>10%</strong> Time Sensitivity +{' '}
            <strong>10%</strong> Community Corroboration.
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Thresholds: 0–29 Low · 30–49 Medium · 50–74 High · 75–100 Critical. These are configurable demonstration rules, not official government standards.
          </p>
        </section>

        <section className="civic-card rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
          <div className="flex items-center gap-2 text-amber-950">
            <ShieldAlert className="h-5 w-5 text-amber-700" />
            <h2 className="text-lg font-semibold">What AI Cannot Determine</h2>
          </div>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-amber-900">
            <li>Hidden structural damage beneath road surfaces, walls, or foundations.</li>
            <li>Exact engineering risk, electrical load hazards, or chemical toxicity from a photo alone.</li>
            <li>Legal liability, code violations, or official government case status.</li>
            <li>Low-confidence predictions (&lt; 65%) always require citizen or moderator confirmation.</li>
          </ul>
        </section>

        <section className="civic-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#0B1F3A]">
            <Lock className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-semibold">Privacy, Data Protection &amp; Open Source</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Citizens can submit anonymously. Uploaded images are stored in private storage with signed URLs and are never used to train models without explicit informed consent. CivicCare AI is licensed under GNU GPL-3.0 and clearly separates Verified Outcomes, Estimated Benefits, and Demonstration Data.
          </p>
        </section>
      </div>
    </div>
  );
}

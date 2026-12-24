'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Camera,
  CheckCircle2,
  Compass,
  Languages,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';

export default function LandingPage() {
  const { t } = useApp();

  const capabilities = [
    {
      icon: Languages,
      title: t.capabilities.multilingualTitle,
      desc: t.capabilities.multilingualDesc,
      color: 'bg-teal-50 text-teal-700',
    },
    {
      icon: Camera,
      title: t.capabilities.visionTitle,
      desc: t.capabilities.visionDesc,
      color: 'bg-sky-50 text-sky-700',
    },
    {
      icon: Layers,
      title: t.capabilities.priorityTitle,
      desc: t.capabilities.priorityDesc,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      icon: Compass,
      title: t.capabilities.routingTitle,
      desc: t.capabilities.routingDesc,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      icon: BarChart3,
      title: t.capabilities.impactTitle,
      desc: t.capabilities.impactDesc,
      color: 'bg-indigo-50 text-indigo-700',
    },
  ];

  return (
    <div className="bg-[#F8FAFC]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B1F3A] via-[#0F2C52] to-[#0D4F5C] py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/15 px-3.5 py-1 text-xs font-medium text-teal-200">
              <Sparkles className="h-3.5 w-3.5" />
              {t.hero.dubaiBadge}
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t.hero.headline}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-200 sm:text-xl">
              {t.hero.subheadline}
            </p>
            <p className="mt-3 text-sm italic text-teal-200/90">
              &ldquo;{t.tagline}&rdquo;
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/report"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-400"
              >
                {t.hero.ctaReport}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <BarChart3 className="h-4 w-4" />
                {t.hero.ctaImpact}
              </Link>
              <Link
                href="/assistant"
                className="inline-flex items-center gap-2 rounded-xl border border-teal-400/40 bg-teal-600/30 px-5 py-3 text-sm font-semibold text-teal-100 transition hover:bg-teal-600/50"
              >
                <Bot className="h-4 w-4" />
                {t.hero.ctaAssistant}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Five Capabilities */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-[#0B1F3A] sm:text-3xl">{t.capabilities.title}</h2>
            <p className="mt-1 text-sm text-slate-600">
              Built to complement Dubai&apos;s existing digital services through multilingual inclusion, explainable AI, and community corroboration.
            </p>
          </div>
          <Link href="/transparency" className="text-sm font-semibold text-teal-700 hover:underline">
            How our AI &amp; scoring work &rarr;
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="civic-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${cap.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#0B1F3A]">{cap.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{cap.desc}</p>
              </div>
            );
          })}

          <div className="civic-card flex flex-col justify-between rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-emerald-50 p-6 shadow-sm">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-600 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[#0B1F3A]">Privacy &amp; Honest AI</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                Anonymous reporting supported. Citizen photos are never used for model training without consent, and AI never claims hidden structural or legal findings.
              </p>
            </div>
            <Link href="/transparency" className="mt-4 text-xs font-semibold text-teal-800 hover:underline">
              Read Privacy &amp; AI Limitations &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Simple 3-Step Workflow */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[#0B1F3A]">Simple 3-Step Citizen Workflow</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Capture & Describe in Your Language',
                desc: 'Upload a photo (up to 8 MB), type or speak in English, Arabic, Hindi, Urdu, Malayalam, or Filipino.',
              },
              {
                step: '02',
                title: 'Explainable AI Triage & Duplicate Check',
                desc: 'Review predicted category, severity, confidence score, and nearby similar reports you can corroborate.',
              },
              {
                step: '03',
                title: 'Pin Location & Route to Official Service',
                desc: 'Select the Dubai location, receive a CivicCare tracking ID, and copy your summary for Dubai Municipality, RTA, or DEWA.',
              },
            ].map((item) => (
              <div key={item.step} className="civic-card rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] px-3 py-1 text-xs font-bold text-white">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  STEP {item.step}
                </span>
                <h3 className="mt-4 text-base font-semibold text-[#0B1F3A]">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-2xl bg-[#0B1F3A] p-6 text-center text-white sm:p-8">
            <p className="mx-auto max-w-3xl text-base font-medium sm:text-lg">
              &ldquo;CivicCare AI doesn&apos;t just help citizens report problems. It helps communities understand, prioritize and measure the changes that make their cities better.&rdquo;
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

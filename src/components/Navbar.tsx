'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Contrast, Globe, Menu, ShieldCheck, Type, X } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { LANGUAGES } from '@/lib/constants';
import type { SupportedLanguage } from '@/types/civic';

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, t, largeText, setLargeText, highContrast, setHighContrast } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: '/', label: t.nav.home },
    { href: '/report', label: t.nav.report },
    { href: '/assistant', label: t.nav.assistant },
    { href: '/reports', label: t.nav.myReports },
    { href: '/dashboard', label: t.nav.dashboard },
    { href: '/admin', label: t.nav.admin },
    { href: '/transparency', label: t.nav.transparency },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-[#0B1F3A] text-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500 text-white shadow">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-bold text-white">{t.appName}</span>
            <span className="block text-[11px] font-normal text-teal-200">Dubai Civic Intelligence</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Controls: Language + Accessibility */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLargeText(!largeText)}
            title={t.accessibility.largeText}
            aria-label={t.accessibility.largeText}
            aria-pressed={largeText}
            className={`hidden rounded-lg border px-2 py-1.5 text-xs font-medium transition sm:inline-flex sm:items-center sm:gap-1 ${
              largeText
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                : 'border-white/20 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Type className="h-3.5 w-3.5" />
            <span className="sr-only md:not-sr-only">A+</span>
          </button>

          <button
            type="button"
            onClick={() => setHighContrast(!highContrast)}
            title={t.accessibility.highContrast}
            aria-label={t.accessibility.highContrast}
            aria-pressed={highContrast}
            className={`hidden rounded-lg border px-2 py-1.5 text-xs font-medium transition sm:inline-flex sm:items-center sm:gap-1 ${
              highContrast
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                : 'border-white/20 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Contrast className="h-3.5 w-3.5" />
          </button>

          <label className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs">
            <Globe className="h-3.5 w-3.5 text-teal-300" />
            <span className="sr-only">Select Language</span>
            <select
              aria-label="Language selector"
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="bg-transparent text-xs font-medium text-white outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-[#0B1F3A] text-white">
                  {l.nativeName} ({l.code.toUpperCase()})
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav className="border-t border-white/10 bg-[#0B1F3A] px-4 py-3 lg:hidden" aria-label="Mobile Navigation">
          <div className="grid grid-cols-2 gap-2">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    active ? 'bg-teal-600 text-white' : 'bg-white/5 text-slate-200'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={() => setLargeText(!largeText)}
              className="flex-1 rounded-lg border border-white/20 px-3 py-1.5 text-xs text-slate-200"
            >
              {t.accessibility.largeText}
            </button>
            <button
              type="button"
              onClick={() => setHighContrast(!highContrast)}
              className="flex-1 rounded-lg border border-white/20 px-3 py-1.5 text-xs text-slate-200"
            >
              {t.accessibility.highContrast}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

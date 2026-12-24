'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/components/AppProvider';

export function Footer() {
  const { t } = useApp();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-8 text-sm text-slate-600">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="max-w-xl">
          <p className="font-semibold text-[#0B1F3A]">{t.appName}</p>
          <p className="mt-1 text-xs text-slate-500">
            Open-source multilingual civic intelligence platform (GPL-3.0). Configured for Dubai, UAE.
            CivicCare AI provides assisted triage and official referral guidance—it is not an official government portal.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-600">
          <Link href="/report" className="hover:text-teal-700">
            {t.nav.report}
          </Link>
          <Link href="/dashboard" className="hover:text-teal-700">
            {t.nav.dashboard}
          </Link>
          <Link href="/transparency" className="hover:text-teal-700">
            {t.nav.transparency}
          </Link>
          <Link href="/admin" className="hover:text-teal-700">
            {t.nav.admin}
          </Link>
        </div>
      </div>
    </footer>
  );
}

'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { LANGUAGES } from '@/lib/constants';
import { TRANSLATIONS, type TranslationDictionary } from '@/lib/i18n/translations';
import type { LanguageMeta, SupportedLanguage } from '@/types/civic';

interface AppContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  languageMeta: LanguageMeta;
  t: TranslationDictionary;
  largeText: boolean;
  setLargeText: (v: boolean) => void;
  highContrast: boolean;
  setHighContrast: (v: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>('en');
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem('civiccare_lang') as SupportedLanguage | null;
    if (saved && LANGUAGES.some((l) => l.code === saved)) {
      queueMicrotask(() => setLanguageState(saved));
    }
  }, []);

  const languageMeta = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  useEffect(() => {
    document.documentElement.lang = languageMeta.code;
    document.documentElement.dir = languageMeta.dir;
    window.localStorage.setItem('civiccare_lang', language);
  }, [language, languageMeta]);

  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText);
  }, [largeText]);

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
  }, [highContrast]);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage: setLanguageState,
        languageMeta,
        t: TRANSLATIONS[language],
        largeText,
        setLargeText,
        highContrast,
        setHighContrast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

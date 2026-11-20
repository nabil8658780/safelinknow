'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { en, bn, PdfLocaleKey } from '@/lib/pdf/locales';

export type PdfLang = 'en' | 'bn';

interface PdfLanguageContextValue {
  lang: PdfLang;
  setLang: (lang: PdfLang) => void;
  toggleLang: () => void;
  t: (key: PdfLocaleKey) => string;
}

const PdfLanguageContext = createContext<PdfLanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  t: (key) => en[key],
});

const STORAGE_KEY = 'safelink_pdf_lang_v1';

export function PdfLanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<PdfLang>('en');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'bn' || saved === 'en') {
        setLangState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLang = (next: PdfLang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const toggleLang = () => setLang(lang === 'en' ? 'bn' : 'en');

  const t = (key: PdfLocaleKey) => (lang === 'bn' ? bn[key] : en[key]);

  return (
    <PdfLanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </PdfLanguageContext.Provider>
  );
}

export function usePdfLanguage() {
  return useContext(PdfLanguageContext);
}

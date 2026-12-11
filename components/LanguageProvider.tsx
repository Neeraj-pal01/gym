"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Language, LocalText } from "../lib/training-data";
import "./language.css";

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (value: LocalText) => string;
  c: (en: string, hi: string, hinglish: string) => string;
};
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, updateLanguage] = useState<Language>("en");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("gymbuzz-language-v1");
      if (saved === "en" || saved === "hi" || saved === "hinglish") updateLanguage(saved);
    } catch { /* Language selection still works when browser storage is unavailable. */ }
  }, []);
  useEffect(() => {
    document.documentElement.lang = language === "hi" ? "hi-IN" : language === "hinglish" ? "hi-Latn" : "en-IN";
    document.documentElement.dataset.language = language;
  }, [language]);
  const setLanguage = useCallback((next: Language) => {
    updateLanguage(next);
    try { localStorage.setItem("gymbuzz-language-v1", next); } catch { /* Use in-memory preference. */ }
  }, []);
  const value = useMemo(() => ({
    language, setLanguage,
    t: (text: LocalText) => text[language],
    c: (en: string, hi: string, hinglish: string) => ({ en, hi, hinglish })[language],
  }), [language, setLanguage]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage, c } = useLanguage();
  return <label className={`language-switcher${compact ? " language-compact" : ""}`}>
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
    <span className="language-sr-only">{c("Choose language", "भाषा चुनें", "Language chuno")}</span>
    <select value={language} onChange={event => setLanguage(event.target.value as Language)} aria-label={c("Choose language", "भाषा चुनें", "Language chuno")}>
      <option value="en">English</option><option value="hi">हिन्दी</option><option value="hinglish">Hinglish</option>
    </select>
  </label>;
}

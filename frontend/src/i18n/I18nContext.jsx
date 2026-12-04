import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import en from './en.json';
import mr from './mr.json';
import hi from './hi.json';

const DICTS = { en, mr, hi };
const STORAGE_KEY = 'haq_saathi_lang';

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && DICTS[saved]) return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  const setLang = useCallback((nextLang) => {
    if (!DICTS[nextLang]) return;
    setLangState(nextLang);
    try {
      localStorage.setItem(STORAGE_KEY, nextLang);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  }, [lang]);

  const t = useCallback(
    (path, fallback = '') => {
      const parts = path.split('.');
      let cur = DICTS[lang];
      for (const p of parts) {
        if (cur && typeof cur === 'object' && p in cur) {
          cur = cur[p];
        } else {
          cur = undefined;
          break;
        }
      }
      if (cur !== undefined) return cur;
      // Fallback to English
      let enCur = DICTS.en;
      for (const p of parts) {
        if (enCur && typeof enCur === 'object' && p in enCur) {
          enCur = enCur[p];
        } else {
          return fallback || path;
        }
      }
      return enCur;
    },
    [lang]
  );

  const pickLocalized = useCallback(
    (obj) => {
      if (!obj) return '';
      if (typeof obj === 'string') return obj;
      return obj[lang] || obj.en || obj.hi || obj.mr || '';
    },
    [lang]
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, t, pickLocalized }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}

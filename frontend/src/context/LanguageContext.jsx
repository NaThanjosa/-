import React, { createContext, useContext, useEffect, useState } from 'react';
import { LANGUAGES, TRANSLATIONS } from '../utils/i18n.js';

const LanguageContext = createContext({
  lang: 'th',
  setLang: () => {},
  t: (key) => key
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem('wanted_lang');
    return LANGUAGES.some((l) => l.code === saved) ? saved : 'th';
  });

  useEffect(() => {
    localStorage.setItem('wanted_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (code) => {
    if (LANGUAGES.some((l) => l.code === code)) {
      setLangState(code);
    }
  };

  const t = (key, vars = {}) => {
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.th;
    let text = dict[key] ?? TRANSLATIONS.th[key] ?? key;
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
    return text;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}


import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function Footer({ settings }) {
  const { t } = useLanguage();

  return (
    <footer className="mt-16 border-t border-white/[0.06] bg-black/30">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-center text-xs text-zinc-500 sm:flex-row sm:px-6 sm:text-left">
        <p className="leading-relaxed">
          {settings.footer_text ||
            '© WAnTeD SHOP · Direct Purchase via Shop Owner · Not affiliated with Valve Corporation'}
        </p>
        <Link to="/admin" className="shrink-0 text-zinc-500 transition-colors hover:text-white">
          {t('footerAdmin')}
        </Link>
      </div>
    </footer>
  );
}

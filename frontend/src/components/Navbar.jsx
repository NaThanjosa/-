import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Globe, Check, ChevronDown, ShieldCheck } from 'lucide-react';
import { LANGUAGES } from '../utils/i18n.js';
import { resolveImageUrl } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function Navbar({ settings }) {
  const { lang, setLang, t } = useLanguage();
  const [langOpen, setLangOpen] = useState(false);
  const dropdownRef = useRef(null);

  const primaryName = settings.shop_name_primary || 'Game Esy';
  const accentName = settings.shop_name_accent || 'Shop';
  const rawLogoSrc = resolveImageUrl(settings.logo_url || '/logo.jpg');
  const logoSrc = rawLogoSrc === '/logo.jpg' ? '/logo.jpg?v=2' : rawLogoSrc;
  const chatLabel =
    lang === 'th'
      ? settings.contact_button_label || `${t('navChatFallback')} ${settings.contact_handle || ''}`
      : `${t('navChatFallback')} ${settings.contact_handle || ''}`.trim();
  const chatUrl = settings.contact_url || '#';

  const activeLang = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setLangOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[var(--bg-main)]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Brand Emblem */}
        <a href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="logo-luxury-frame h-10 w-10 shrink-0 rounded-xl transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12">
            <div className="logo-luxury-inner rounded-[10px]">
              <img
                src={logoSrc}
                alt={`${primaryName} ${accentName}`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="flex min-w-0 flex-col leading-none">
            <span className="truncate text-base font-extrabold tracking-wider sm:text-lg">
              <span className="text-white">{primaryName}</span>{' '}
              <span className="brand-text-shimmer">{accentName}</span>
            </span>
            <span className="mt-0.5 hidden text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500 sm:block">
              DIGITAL GAME STORE
            </span>
          </div>
        </a>

        {/* Clean Center Links */}
        <nav className="hidden items-center gap-6 text-xs font-medium text-zinc-400 md:flex">
          <a href="#catalog" className="transition hover:text-white">
            {t('navCatalog')}
          </a>
          <a href="#how-to-order" className="transition hover:text-white">
            {t('navHowToOrder')}
          </a>
        </nav>

        {/* Right Actions: Language Switcher + Chat CTA */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {/* Language Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-label="Change language"
              aria-expanded={langOpen}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.08] sm:px-3"
            >
              <Globe className="theme-accent-text h-3.5 w-3.5" />
              <span>{activeLang.short}</span>
              <ChevronDown
                className={`h-3 w-3 text-zinc-400 transition-transform ${
                  langOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langOpen && (
              <div className="animate-modal-pop theme-surface absolute right-0 mt-2 w-40 overflow-hidden rounded-xl border border-white/10 p-1.5 shadow-2xl">
                {LANGUAGES.map((item) => {
                  const isSelected = item.code === lang;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        setLang(item.code);
                        setLangOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition ${
                        isSelected
                          ? 'theme-accent-soft font-bold'
                          : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Admin Shortcut Button */}
          <Link
            to="/admin"
            title={t('footerAdmin')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2 text-xs font-semibold text-zinc-300 transition hover:border-white/25 hover:bg-white/[0.09] hover:text-white sm:px-3"
          >
            <ShieldCheck className="theme-accent-text h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{t('footerAdmin')}</span>
          </Link>

          {/* Contact CTA */}
          <a
            href={chatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shimmer theme-cta inline-flex max-w-[140px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all hover:scale-[1.02] hover:brightness-110 active:scale-[0.98] sm:max-w-none sm:gap-2 sm:px-4 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span className="truncate">{chatLabel}</span>
          </a>
        </div>
      </div>
    </header>
  );
}

import React from 'react';
import {
  ShieldCheck,
  Zap,
  MessageCircle,
  Megaphone,
  Flame,
  ArrowDown,
  Sparkles
} from 'lucide-react';
import { resolveImageUrl } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { formatBaht, getDiscountPercent } from './GameCard.jsx';

export default function Hero({ settings, spotlightGame, onBuyClick }) {
  const { lang, t } = useLanguage();

  const isThai = lang === 'th';
  const heroPrimary = isThai
    ? settings.hero_title_primary || t('heroTitlePrimary')
    : t('heroTitlePrimary');
  const heroAccent = isThai
    ? settings.hero_title_accent || t('heroTitleAccent')
    : t('heroTitleAccent');
  const heroSubtitle = isThai ? settings.hero_subtitle || t('heroSubtitle') : t('heroSubtitle');

  const badges = [
    { icon: ShieldCheck, text: isThai ? settings.trust_badge_1 || t('trust1') : t('trust1') },
    { icon: Zap, text: isThai ? settings.trust_badge_2 || t('trust2') : t('trust2') },
    { icon: MessageCircle, text: isThai ? settings.trust_badge_3 || t('trust3') : t('trust3') }
  ].filter((b) => b.text && b.text.trim());

  const spotlightDiscount = spotlightGame
    ? getDiscountPercent(spotlightGame.price, spotlightGame.original_price)
    : null;

  const buyLabel = isThai ? settings.buy_button_label || t('buyBtn') : t('buyBtn');

  return (
    <section className="wanted-hero-bg relative overflow-hidden border-b border-white/[0.06]">
      {/* Breathing Ambient Orbs */}
      <div
        className="animate-ambient-pulse pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl sm:h-80 sm:w-80"
        style={{ background: 'var(--orb-1)' }}
      />
      <div
        className="animate-ambient-pulse pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full blur-3xl sm:h-80 sm:w-80"
        style={{ background: 'var(--orb-2)', animationDelay: '2.5s' }}
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:py-16">
        {/* Left: Copy & CTA */}
        <div className="animate-fade-up lg:col-span-7">
          {isThai && settings.announcement_text ? (
            <div className="theme-accent-soft mb-4 inline-flex max-w-full items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium sm:mb-5">
              <Megaphone className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{settings.announcement_text}</span>
            </div>
          ) : (
            <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 sm:mb-5">
              <Sparkles className="theme-accent-text h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t('heroDefaultBadge')}</span>
            </div>
          )}

          <h1 className="text-2xl font-extrabold leading-[1.18] tracking-tight text-white sm:text-4xl lg:text-5xl">
            <span>{heroPrimary}</span>{' '}
            <span className="brand-text-shimmer">{heroAccent}</span>
          </h1>

          {heroSubtitle && (
            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:mt-4 sm:text-base">
              {heroSubtitle}
            </p>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <a
              href="#catalog"
              className="btn-shimmer theme-accent-bg inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all hover:scale-[1.02] hover:brightness-110 active:scale-95 sm:w-auto"
            >
              <span>{t('heroBrowseBtn')}</span>
              <ArrowDown className="h-4 w-4" />
            </a>
            <a
              href={settings.contact_url || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.08] sm:w-auto"
            >
              <MessageCircle className="theme-accent-text h-4 w-4" />
              <span>{t('heroChatBtn')}</span>
            </a>
          </div>

          {/* Trust Badges */}
          {badges.length > 0 && (
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-white/[0.06] pt-5 sm:mt-8 sm:gap-x-6 sm:pt-6">
              {badges.map(({ icon: Icon, text }, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-zinc-300 sm:text-sm">
                  <Icon className="theme-accent-text h-4 w-4 shrink-0" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Featured Deal Spotlight Card */}
        {spotlightGame && (
          <div className="animate-fade-up lg:col-span-5" style={{ animationDelay: '140ms' }}>
            <div className="animate-float-slow theme-surface relative overflow-hidden rounded-2xl border border-white/15 p-3 shadow-[0_24px_65px_rgba(0,0,0,0.7)] backdrop-blur">
              <div className="mb-2.5 flex items-center justify-between px-1">
                <span className="theme-accent-text inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                  <Flame className="h-3.5 w-3.5" />
                  {t('spotlightLabel')}
                </span>
                {spotlightDiscount && (
                  <span className="theme-discount-badge rounded-md px-2 py-0.5 text-[11px] font-extrabold">
                    {t('spotlightSave')} -{spotlightDiscount}%
                  </span>
                )}
              </div>

              <div
                onClick={() => onBuyClick(spotlightGame)}
                className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-xl bg-zinc-900"
              >
                {spotlightGame.image_url && (
                  <img
                    src={resolveImageUrl(spotlightGame.image_url)}
                    alt={spotlightGame.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <div className="theme-accent-text text-[10px] font-semibold uppercase tracking-wider">
                      {spotlightGame.category_name || 'FEATURED'}
                    </div>
                    <div className="truncate text-sm font-bold text-white sm:text-base">
                      {spotlightGame.title}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    {spotlightDiscount && (
                      <div className="text-[11px] text-zinc-400 line-through">
                        {formatBaht(spotlightGame.original_price)}
                      </div>
                    )}
                    <div className="theme-accent-text text-base font-extrabold leading-none sm:text-lg">
                      {formatBaht(spotlightGame.price)}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onBuyClick(spotlightGame)}
                className="btn-shimmer theme-cta mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition hover:brightness-110 active:scale-[0.98]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>
                  {isThai ? `${buyLabel}${t('spotlightBuySuffix')}` : `${buyLabel} · ${t('spotlightBuySuffix')}`}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

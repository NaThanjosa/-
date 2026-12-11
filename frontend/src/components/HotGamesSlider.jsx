import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Trophy, Calendar, MessageCircle } from 'lucide-react';
import { resolveImageUrl } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { formatBaht, getDiscountPercent } from './GameCard.jsx';

export default function HotGamesSlider({ games, settings = {}, buyLabel, onBuyClick }) {
  const { lang, t } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(0);

  const count = games.length;
  const isThai = lang === 'th';

  useEffect(() => {
    if (currentIndex >= count && count > 0) {
      setCurrentIndex(0);
    }
  }, [count, currentIndex]);

  useEffect(() => {
    if (paused || count <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % count);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused, count]);

  if (!count) return null;

  const activeGame = games[currentIndex] || games[0];
  const discount = getDiscountPercent(activeGame.price, activeGame.original_price);

  const sectionTitle = isThai
    ? settings.monthly_top_title || t('monthlyTitle')
    : t('monthlyTitle');
  const monthLabel = isThai
    ? settings.monthly_top_month || t('monthlyMonth')
    : t('monthlyMonth');
  const sectionSubtitle = isThai
    ? settings.monthly_top_subtitle || t('monthlySubtitle')
    : t('monthlySubtitle');
  const effectiveBuyLabel = isThai ? buyLabel || t('buyBtn') : t('buyBtn');

  const goPrev = () => setCurrentIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setCurrentIndex((prev) => (prev + 1) % count);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX || 0;
    setPaused(true);
  };

  const handleTouchEnd = (e) => {
    const endX = e.changedTouches[0]?.clientX || 0;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goNext();
      else goPrev();
    }
    setPaused(false);
  };

  return (
    <section className="animate-fade-up mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="theme-accent-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
            <Trophy className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold tracking-tight text-white sm:text-xl">
                {sectionTitle}
              </h2>
              <span className="theme-accent-soft inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold">
                <Calendar className="h-3 w-3 shrink-0" />
                <span>{monthLabel}</span>
              </span>
            </div>
            <p className="text-xs text-zinc-500">{sectionSubtitle}</p>
          </div>
        </div>

        {count > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous"
              className="theme-surface flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-zinc-300 transition-all hover:scale-105 hover:border-white/30 hover:text-white active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next"
              className="theme-surface flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-zinc-300 transition-all hover:scale-105 hover:border-white/30 hover:text-white active:scale-95"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Slider Frame */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        {/* Main Showcase Banner */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="theme-surface relative overflow-hidden rounded-2xl border border-white/[0.08] shadow-[0_24px_60px_rgba(0,0,0,0.55)] lg:col-span-8"
        >
          <div className="relative min-h-[260px] w-full overflow-hidden bg-zinc-950 sm:aspect-[21/10] sm:min-h-0">
            {games.map((g, idx) => {
              const isCurrent = idx === currentIndex;
              return (
                <img
                  key={g.id}
                  src={resolveImageUrl(g.image_url)}
                  alt={g.title}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                    isCurrent
                      ? 'animate-ken-burns opacity-100'
                      : 'pointer-events-none opacity-0'
                  }`}
                />
              );
            })}

            {/* Cinematic Vignette Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/55 to-black/20" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#09090B]/85 via-transparent to-transparent" />

            {/* Top Badges */}
            <div
              key={`badge-${activeGame.id}`}
              className="animate-slide-content absolute left-3.5 top-3.5 right-3.5 flex flex-wrap items-center gap-1.5 sm:left-4 sm:top-4 sm:gap-2"
            >
              <span className="theme-accent-bg inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-extrabold sm:text-[11px]">
                <Trophy className="h-3 w-3" />
                TOP {currentIndex + 1} {t('monthlyTopBadge')}
              </span>
              {discount && (
                <span className="theme-discount-badge rounded-lg px-2 py-1 text-[10px] font-extrabold shadow sm:px-2.5 sm:text-[11px]">
                  -{discount}%
                </span>
              )}
              {activeGame.platform && (
                <span className="rounded-lg border border-white/15 bg-black/60 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-200 backdrop-blur sm:px-2.5">
                  {activeGame.platform}
                </span>
              )}
            </div>

            {/* Bottom Info Overlay (Animated per slide) */}
            <div
              key={`info-${activeGame.id}`}
              className="animate-slide-content absolute bottom-0 left-0 right-0 flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-end sm:gap-4 sm:p-6"
            >
              <div className="max-w-lg">
                <span className="theme-accent-text text-[10px] font-bold uppercase tracking-wider sm:text-[11px]">
                  {activeGame.category_name || 'BEST SELLER'}
                </span>
                <h3 className="mt-0.5 line-clamp-1 text-lg font-extrabold text-white drop-shadow sm:text-3xl">
                  {activeGame.title}
                </h3>
                {activeGame.description && (
                  <p className="mt-1 line-clamp-2 hidden text-xs leading-relaxed text-zinc-300/90 sm:block sm:text-sm">
                    {activeGame.description}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-2">
                <div className="text-left sm:text-right">
                  {discount && (
                    <div className="text-[11px] text-zinc-400 line-through sm:text-xs">
                      {formatBaht(activeGame.original_price)}
                    </div>
                  )}
                  <div className="theme-accent-text text-xl font-extrabold leading-none drop-shadow sm:text-2xl">
                    {formatBaht(activeGame.price)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onBuyClick(activeGame)}
                  className="btn-shimmer theme-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition hover:scale-[1.03] hover:brightness-110 active:scale-95 sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>{effectiveBuyLabel}</span>
                </button>
              </div>
            </div>

            {/* Smooth Auto-Play Progress Bar */}
            {count > 1 && (
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/10">
                <div
                  key={`prog-${currentIndex}`}
                  style={{
                    animationPlayState: paused ? 'paused' : 'running',
                    background: 'linear-gradient(90deg, var(--cta-from), var(--accent))'
                  }}
                  className="animate-slider-progress h-full w-full"
                />
              </div>
            )}
          </div>

          {/* Mobile Dots */}
          {count > 1 && (
            <div className="theme-surface flex items-center justify-center gap-1.5 py-3 lg:hidden">
              {games.map((g, idx) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Rank ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === currentIndex ? 'w-8 bg-[var(--accent)]' : 'w-2 bg-zinc-700 hover:bg-zinc-500'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Desktop Right Side Top 5 Monthly Ranking List */}
        <div className="hidden flex-col justify-between gap-2 lg:col-span-4 lg:flex">
          {games.map((g, idx) => {
            const isActive = idx === currentIndex;
            const gDiscount = getDiscountPercent(g.price, g.original_price);
            const rankColors = [
              'theme-accent-bg',
              'bg-zinc-300 text-zinc-950',
              'bg-amber-700 text-white',
              'bg-zinc-800 text-zinc-300',
              'bg-zinc-800 text-zinc-300'
            ];
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`group relative flex flex-1 items-center gap-3 overflow-hidden rounded-xl border p-2.5 text-left transition-all duration-300 ${
                  isActive
                    ? 'theme-elevated translate-x-1 border-[var(--accent)]/50'
                    : 'theme-surface border-white/[0.06] hover:translate-x-0.5 hover:border-white/15'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold transition-transform duration-300 ${
                    isActive ? 'scale-110' : ''
                  } ${rankColors[idx] || 'bg-zinc-800 text-zinc-300'}`}
                >
                  {idx + 1}
                </span>

                <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                  {g.image_url && (
                    <img
                      src={resolveImageUrl(g.image_url)}
                      alt={g.title}
                      className={`h-full w-full object-cover transition-transform duration-500 ${
                        isActive ? 'scale-105' : 'group-hover:scale-105'
                      }`}
                    />
                  )}
                  {gDiscount && (
                    <span className="theme-discount-badge absolute bottom-1 right-1 rounded px-1 text-[9px] font-bold">
                      -{gDiscount}%
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div
                    className={`truncate text-xs font-bold transition-colors ${
                      isActive ? 'theme-accent-text' : 'text-zinc-200 group-hover:text-white'
                    }`}
                  >
                    {g.title}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                    <span className="theme-accent-text font-bold">{formatBaht(g.price)}</span>
                    {gDiscount && (
                      <span className="text-zinc-500 line-through">
                        {formatBaht(g.original_price)}
                      </span>
                    )}
                  </div>
                </div>

                {isActive && count > 1 && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/5">
                    <div
                      key={`row-prog-${currentIndex}`}
                      style={{
                        animationPlayState: paused ? 'paused' : 'running',
                        background: 'linear-gradient(90deg, var(--accent), var(--cta-from))'
                      }}
                      className="animate-slider-progress h-full w-full"
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

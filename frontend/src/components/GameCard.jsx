import React from 'react';
import { MessageCircle, Gamepad2 } from 'lucide-react';
import { resolveImageUrl } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export function formatBaht(amount) {
  return `฿${Number(amount || 0).toLocaleString('th-TH')}`;
}

export function getDiscountPercent(price, originalPrice) {
  if (!originalPrice || Number(originalPrice) <= Number(price)) return null;
  const pct = Math.round(((Number(originalPrice) - Number(price)) / Number(originalPrice)) * 100);
  return pct > 0 ? pct : null;
}

export default function GameCard({ game, buyLabel, onBuyClick, index = 0 }) {
  const { lang, t } = useLanguage();
  const discount = getDiscountPercent(game.price, game.original_price);
  const imgSrc = resolveImageUrl(game.image_url);
  const effectiveBuyLabel = lang === 'th' ? buyLabel || t('buyBtn') : t('buyBtn');

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 45, 360)}ms` }}
      className="animate-fade-up theme-surface theme-card-hover group flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] hover:-translate-y-1.5"
    >
      {/* Cover Image */}
      <div
        onClick={() => onBuyClick(game)}
        className="card-shine relative aspect-[16/9] w-full cursor-pointer overflow-hidden bg-zinc-900"
      >
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={game.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-zinc-700">
            <Gamepad2 className="h-10 w-10" />
          </div>
        )}

        <div
          className="absolute inset-x-0 bottom-0 h-12"
          style={{ background: 'linear-gradient(to top, var(--bg-surface), transparent)' }}
        />

        {discount && (
          <span className="theme-discount-badge absolute left-3 top-3 rounded-lg px-2 py-0.5 text-[11px] font-extrabold shadow-md">
            -{discount}%
          </span>
        )}

        {game.platform && (
          <span className="absolute right-3 top-3 rounded-md border border-white/10 bg-black/65 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-200 backdrop-blur-md">
            {game.platform}
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-2">
        <span className="theme-accent-text text-[11px] font-semibold uppercase tracking-wider opacity-85">
          {game.category_name || 'GAME'}
        </span>

        <h3
          onClick={() => onBuyClick(game)}
          className="mt-1 line-clamp-1 cursor-pointer text-[15px] font-bold text-zinc-100 transition-colors"
          title={game.title}
        >
          {game.title}
        </h3>

        <div className="mt-4 flex items-end justify-between gap-2 border-t border-white/[0.06] pt-3.5">
          <div className="flex flex-col">
            {discount ? (
              <span className="text-[11px] text-zinc-500 line-through">
                {formatBaht(game.original_price)}
              </span>
            ) : (
              <span className="text-[11px] text-zinc-500">{t('specialPrice')}</span>
            )}
            <span className="theme-accent-text text-lg font-extrabold leading-tight">
              {formatBaht(game.price)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onBuyClick(game)}
            className="btn-shimmer theme-cta inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all hover:brightness-110 active:scale-95 sm:px-3.5"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{effectiveBuyLabel}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

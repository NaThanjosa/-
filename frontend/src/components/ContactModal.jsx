import React, { useEffect, useState } from 'react';
import { X, Copy, Check, ExternalLink, MessageCircle, ShieldCheck } from 'lucide-react';
import { resolveImageUrl } from '../api/client.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { formatBaht, getDiscountPercent } from './GameCard.jsx';

export default function ContactModal({ game, settings, onClose }) {
  const { lang, t } = useLanguage();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!game) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [game, onClose]);

  if (!game) return null;

  const isThai = lang === 'th';
  const discount = getDiscountPercent(game.price, game.original_price);
  const template = isThai
    ? settings.chat_message_template || t('orderTemplate')
    : t('orderTemplate');

  const orderMessage = template
    .replaceAll('{title}', game.title)
    .replaceAll('{price}', Number(game.price).toLocaleString('th-TH'))
    .replaceAll('{platform}', game.platform || 'Steam');

  const primaryChatUrl = game.custom_contact_url || settings.contact_url || '#';
  const secondaryChatUrl = settings.contact_secondary_url || '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleCopyAndOpen = async (url) => {
    await handleCopy();
    if (url && url !== '#') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      className="animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop theme-surface relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-zinc-300 backdrop-blur transition hover:bg-black/85 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Game Banner */}
        <div className="relative aspect-[16/9] w-full bg-zinc-950">
          {game.image_url && (
            <img
              src={resolveImageUrl(game.image_url)}
              alt={game.title}
              className="h-full w-full object-cover"
            />
          )}
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to top, var(--bg-surface), transparent 60%)' }}
          />
          {discount && (
            <span className="theme-discount-badge absolute left-3 top-3 rounded-lg px-2.5 py-0.5 text-xs font-extrabold">
              -{discount}%
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-4 pt-2 sm:p-5 sm:pt-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="theme-accent-text text-[11px] font-semibold uppercase tracking-wider">
                {game.category_name || 'GAME'} · {game.platform || 'Steam'}
              </span>
              <h2 className="mt-0.5 text-lg font-bold text-white sm:text-xl">{game.title}</h2>
            </div>
            <div className="shrink-0 text-right">
              {discount && (
                <div className="text-xs text-zinc-500 line-through">
                  {formatBaht(game.original_price)}
                </div>
              )}
              <div className="theme-accent-text text-xl font-extrabold">{formatBaht(game.price)}</div>
            </div>
          </div>

          {game.description && (
            <p className="mt-3 text-xs leading-relaxed text-zinc-400 sm:text-sm">
              {game.description}
            </p>
          )}

          {/* Copyable Message Box */}
          <div className="theme-bg mt-4 rounded-xl border border-white/10 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-400">{t('modalMessageLabel')}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">{t('modalCopied')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="theme-accent-text h-3.5 w-3.5" />
                    <span>{t('modalCopy')}</span>
                  </>
                )}
              </button>
            </div>
            <p className="mt-2 select-all break-words text-sm text-zinc-200">{orderMessage}</p>
          </div>

          {/* Direct Chat Actions */}
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => handleCopyAndOpen(primaryChatUrl)}
              className="btn-shimmer theme-cta flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition hover:brightness-110 active:scale-[0.98] sm:text-sm"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {t('modalCopyAndChat')} ({settings.contact_platform || 'Shop'}{' '}
                {settings.contact_handle || ''})
              </span>
              <ExternalLink className="h-4 w-4 shrink-0 opacity-80" />
            </button>

            {secondaryChatUrl && (
              <button
                type="button"
                onClick={() => handleCopyAndOpen(secondaryChatUrl)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/10 sm:text-sm"
              >
                <MessageCircle className="theme-accent-text h-4 w-4 shrink-0" />
                <span className="truncate">
                  {isThai
                    ? settings.contact_secondary_label || t('modalSecondaryChat')
                    : t('modalSecondaryChat')}
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
              </button>
            )}
          </div>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-zinc-500 sm:text-xs">
            <ShieldCheck className="theme-accent-text h-3.5 w-3.5 shrink-0" />
            <span>{t('modalDirectNote')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

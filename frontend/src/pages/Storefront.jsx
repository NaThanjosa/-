import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Gamepad2,
  MousePointerClick,
  MessageSquareText,
  Gift,
  ArrowUpDown
} from 'lucide-react';
import { api, resolveImageUrl } from '../api/client.js';
import { applyTheme } from '../utils/themes.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import Navbar from '../components/Navbar.jsx';
import Hero from '../components/Hero.jsx';
import HotGamesSlider from '../components/HotGamesSlider.jsx';
import GameCard, { getDiscountPercent } from '../components/GameCard.jsx';
import ContactModal from '../components/ContactModal.jsx';
import Footer from '../components/Footer.jsx';

export default function Storefront() {
  const { t } = useLanguage();
  const [settings, setSettings] = useState({});
  const [categories, setCategories] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [selectedGame, setSelectedGame] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .getStorefront()
      .then((data) => {
        if (!active) return;
        setSettings(data.settings || {});
        setCategories(data.categories || []);
        setGames(data.games || []);
        applyTheme(data.settings?.site_theme);

        const shopTitle = `${data.settings?.shop_name_primary || 'WAnTeD'} ${data.settings?.shop_name_accent || 'SHOP'}`;
        document.title = `${shopTitle} — ${data.settings?.hero_title_primary || 'Digital Game Store'}`;

        const iconLink = document.querySelector("link[rel~='icon']");
        if (iconLink && data.settings?.logo_url) {
          iconLink.href = resolveImageUrl(data.settings.logo_url);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || t('loadError'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Pick best discounted game for Hero Spotlight
  const spotlightGame = useMemo(() => {
    if (!games.length) return null;
    const sorted = [...games].sort((a, b) => {
      const da = getDiscountPercent(a.price, a.original_price) || 0;
      const db = getDiscountPercent(b.price, b.original_price) || 0;
      return db - da;
    });
    return sorted[0];
  }, [games]);

  // Hot games for the featured slider (admin-flagged first, fallback to top 5)
  const hotGames = useMemo(() => {
    const featured = games.filter((g) => Boolean(g.is_featured));
    if (featured.length > 0) return featured.slice(0, 5);
    return games.slice(0, 5);
  }, [games]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = games.filter((game) => {
      const matchCategory =
        selectedCategory === 'all' || String(game.category_slug) === selectedCategory;
      const matchSearch =
        !q ||
        game.title.toLowerCase().includes(q) ||
        (game.category_name || '').toLowerCase().includes(q) ||
        (game.description || '').toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    if (sortBy === 'discount_desc') {
      return [...list].sort((a, b) => {
        const da = getDiscountPercent(a.price, a.original_price) || 0;
        const db = getDiscountPercent(b.price, b.original_price) || 0;
        return db - da;
      });
    }
    return list;
  }, [games, searchQuery, selectedCategory, sortBy]);

  const handleBuyClick = (game) => {
    setSelectedGame(game);
    api.trackGameInquiry(game.id).catch(() => {});
  };

  return (
    <div className="theme-bg flex min-h-screen flex-col text-zinc-100">
      <Navbar settings={settings} />
      <Hero settings={settings} spotlightGame={spotlightGame} onBuyClick={handleBuyClick} />
      <HotGamesSlider
        games={hotGames}
        settings={settings}
        buyLabel={settings.buy_button_label}
        onBuyClick={handleBuyClick}
      />

      <main id="catalog" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 sm:px-6 sm:pt-10">
        {/* Section Header + Controls */}
        <div className="theme-surface flex flex-col gap-3.5 rounded-2xl border border-white/[0.06] p-3.5 backdrop-blur sm:gap-4 sm:p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="theme-bg w-full rounded-xl border border-white/10 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[var(--accent)]/60"
              />
            </div>

            <div className="flex items-center justify-between gap-2.5 sm:justify-end">
              <span className="text-xs text-zinc-500">
                {t('foundGames', { count: filteredGames.length })}
              </span>
              <div className="relative">
                <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="theme-bg appearance-none rounded-xl border border-white/10 py-2.5 pl-9 pr-8 text-xs font-medium text-zinc-200 outline-none transition focus:border-[var(--accent)]/60"
                >
                  <option value="default">{t('sortDefault')}</option>
                  <option value="discount_desc">{t('sortDiscount')}</option>
                  <option value="price_asc">{t('sortPriceAsc')}</option>
                  <option value="price_desc">{t('sortPriceDesc')}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Tabs (Horizontal scroll on mobile, wrap on desktop) */}
          <div className="-mx-1 flex items-center gap-2 overflow-x-auto border-t border-white/[0.05] px-1 pt-3 sm:flex-wrap sm:overflow-visible">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                selectedCategory === 'all'
                  ? 'theme-accent-bg'
                  : 'bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              {t('allCategories')} ({games.length})
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  selectedCategory === cat.slug
                    ? 'theme-accent-bg'
                    : 'bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Games Grid */}
        {loading ? (
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="theme-surface h-72 animate-pulse rounded-2xl border border-white/5"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-12 rounded-2xl border border-rose-500/25 bg-rose-500/10 p-8 text-center">
            <p className="text-sm text-rose-300">{error}</p>
          </div>
        ) : filteredGames.length === 0 ? (
          <div className="theme-surface mt-12 flex flex-col items-center justify-center rounded-2xl border border-white/5 py-16 text-center">
            <Gamepad2 className="h-12 w-12 text-zinc-700" />
            <h3 className="mt-3 text-base font-semibold text-zinc-300">{t('emptyTitle')}</h3>
            <p className="mt-1 text-xs text-zinc-500">{t('emptySubtitle')}</p>
            {(searchQuery || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="theme-accent-soft mt-4 inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-medium hover:brightness-110"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{t('clearFilters')}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {filteredGames.map((game, idx) => (
              <GameCard
                key={`${selectedCategory}-${sortBy}-${game.id}`}
                game={game}
                index={idx}
                buyLabel={settings.buy_button_label}
                onBuyClick={handleBuyClick}
              />
            ))}
          </div>
        )}

        {/* How to Order 3-Step Strip */}
        <section
          id="how-to-order"
          className="theme-surface mt-14 rounded-2xl border border-white/[0.06] p-5 sm:mt-16 sm:p-8"
        >
          <div className="mb-6 text-center">
            <span className="theme-accent-text text-[11px] font-bold uppercase tracking-[0.2em]">
              {t('howToOrderEyebrow')}
            </span>
            <h2 className="mt-1 text-lg font-extrabold text-white sm:text-2xl">
              {t('howToOrderTitle')}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="theme-bg rounded-xl border border-white/[0.05] p-5">
              <div className="theme-accent-soft flex h-10 w-10 items-center justify-center rounded-xl border">
                <MousePointerClick className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-white">{t('step1Title')}</h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{t('step1Desc')}</p>
            </div>

            <div className="theme-bg rounded-xl border border-white/[0.05] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30">
                <MessageSquareText className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-white">{t('step2Title')}</h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{t('step2Desc')}</p>
            </div>

            <div className="theme-bg rounded-xl border border-white/[0.05] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                <Gift className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-white">{t('step3Title')}</h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{t('step3Desc')}</p>
            </div>
          </div>
        </section>
      </main>

      <Footer settings={settings} />

      <ContactModal
        game={selectedGame}
        settings={settings}
        onClose={() => setSelectedGame(null)}
      />
    </div>
  );
}

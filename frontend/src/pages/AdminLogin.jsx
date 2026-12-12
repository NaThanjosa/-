import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, User, ArrowLeft, LogIn, Eye, EyeOff } from 'lucide-react';
import { api, resolveImageUrl, setAuthToken } from '../api/client.js';
import { applyTheme } from '../utils/themes.js';

const ALLOWED_CHAR_REGEX = /^[\x21-\x7E]*$/;
const stripDisallowedChars = (value) => value.replace(/[^\x21-\x7E]/g, '');

export default function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [logoUrl, setLogoUrl] = useState('/logo.jpg?v=2');
  const [shopPrimary, setShopPrimary] = useState('Game Esy');
  const [shopAccent, setShopAccent] = useState('Shop');
  const [error, setError] = useState('');
  const [inputWarning, setInputWarning] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .getStorefront()
      .then((data) => {
        const s = data.settings || {};
        if (s.logo_url) {
          const resolved = resolveImageUrl(s.logo_url);
          setLogoUrl(resolved === '/logo.jpg' ? '/logo.jpg?v=2' : resolved);
        }
        const primary = s.shop_name_primary || 'Game Esy';
        const accent = s.shop_name_accent || 'Shop';
        setShopPrimary(primary);
        setShopAccent(accent);
        document.title = `${primary} ADMIN`;
        if (s.site_theme) {
          applyTheme(s.site_theme);
        }
      })
      .catch(() => {});
  }, []);

  const handleCredentialChange = (setter) => (e) => {
    const raw = e.target.value;
    const cleaned = stripDisallowedChars(raw);
    if (raw !== cleaned) {
      setInputWarning('กรอกได้เฉพาะภาษาอังกฤษ ตัวเลข และอักษรพิเศษเท่านั้น (กรุณาเปลี่ยนภาษาแป้นพิมพ์)');
    } else if (inputWarning) {
      setInputWarning('');
    }
    setter(cleaned);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!ALLOWED_CHAR_REGEX.test(username) || !ALLOWED_CHAR_REGEX.test(password)) {
      setError('กรอกได้เฉพาะภาษาอังกฤษ ตัวเลข และอักษรพิเศษเท่านั้น');
      return;
    }
    setLoading(true);
    try {
      const data = await api.login(username, password);
      setAuthToken(data.token);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'เข้าสู่ระบบไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wanted-hero-bg flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-amber-400/20 bg-[#121216]/95 p-7 shadow-2xl backdrop-blur-xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="logo-luxury-frame h-16 w-16 rounded-2xl">
            <div className="logo-luxury-inner rounded-[14px]">
              <img src={logoUrl} alt={`${shopPrimary} ${shopAccent}`} className="h-full w-full object-cover" />
            </div>
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-wider">
            <span className="text-white">{shopPrimary}</span>{' '}
            <span className="brand-text-shimmer">ADMIN</span>
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            ระบบจัดการหลังบ้านร้านเกม {shopPrimary} {shopAccent}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        {inputWarning && (
          <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
            {inputWarning}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">ชื่อผู้ใช้</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                required
                value={username}
                onChange={handleCredentialChange(setUsername)}
                autoComplete="username"
                spellCheck={false}
                placeholder="ชื่อผู้ใช้แอดมิน (A-Z, 0-9, อักษรพิเศษ)"
                className="w-full rounded-xl border border-white/10 bg-[#09090B] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition focus:border-amber-400/60"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">รหัสผ่าน</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={handleCredentialChange(setPassword)}
                autoComplete="current-password"
                spellCheck={false}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-[#09090B] py-2.5 pl-10 pr-11 text-sm text-white outline-none transition focus:border-amber-400/60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 transition hover:text-zinc-200"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-shimmer theme-cta flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition hover:brightness-110 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            <span>{loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบแอดมิน'}</span>
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-zinc-400 transition hover:text-amber-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>กลับไปหน้าร้าน</span>
          </Link>
          <span className="text-zinc-500">เฉพาะผู้ดูแลระบบ</span>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Gamepad2,
  Tags,
  Settings,
  Shield,
  LogOut,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  Search,
  Save,
  X,
  TrendingUp,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  Flame,
  Palette
} from 'lucide-react';
import { api, getAuthToken, resolveImageUrl, setAuthToken } from '../api/client.js';
import { THEME_PRESETS, applyTheme } from '../utils/themes.js';
import { formatBaht, getDiscountPercent } from '../components/GameCard.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import SalesDashboard from '../components/SalesDashboard.jsx';

const EMPTY_GAME = {
  title: '',
  category_id: '',
  price: '',
  original_price: '',
  image_url: '',
  description: '',
  platform: 'Steam',
  custom_contact_url: '',
  is_active: 1,
  is_featured: 0,
  sort_order: 0
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Data states
  const [salesSummary, setSalesSummary] = useState(null);
  const [games, setGames] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState({});

  // Game filter & modal
  const [gameSearch, setGameSearch] = useState('');
  const [gameCatFilter, setGameCatFilter] = useState('all');
  const [gameModalOpen, setGameModalOpen] = useState(false);
  const [editingGameId, setEditingGameId] = useState(null);
  const [gameForm, setGameForm] = useState(EMPTY_GAME);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingGame, setSavingGame] = useState(false);

  // Category form
  const [catName, setCatName] = useState('');
  const [catOrder, setCatOrder] = useState('0');
  const [editingCat, setEditingCat] = useState(null);

  // Settings save state
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // Account form
  const [accForm, setAccForm] = useState({
    currentPassword: '',
    newUsername: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [savingAccount, setSavingAccount] = useState(false);

  // Global Confirm Popup state
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    confirmText: 'ยืนยัน',
    variant: 'warning',
    onConfirm: null
  });
  const [confirmLoading, setConfirmLoading] = useState(false);

  const askConfirm = ({ title, message, confirmText = 'ยืนยันทำรายการ', variant = 'warning', onConfirm }) => {
    setConfirmState({ open: true, title, message, confirmText, variant, onConfirm });
  };

  const closeConfirm = () => {
    if (confirmLoading) return;
    setConfirmState((prev) => ({ ...prev, open: false, onConfirm: null }));
  };

  const runConfirmedAction = async () => {
    if (!confirmState.onConfirm) return;
    setConfirmLoading(true);
    try {
      await confirmState.onConfirm();
    } finally {
      setConfirmLoading(false);
      setConfirmState((prev) => ({ ...prev, open: false, onConfirm: null }));
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadAllData = async () => {
    try {
      const [meRes, salesRes, gamesRes, catsRes, settingsRes] = await Promise.all([
        api.getMe(),
        api.getSalesSummary(),
        api.getAdminGames(),
        api.getAdminCategories(),
        api.getSettings()
      ]);
      setAdminUser(meRes.admin);
      setAccForm((prev) => ({ ...prev, newUsername: meRes.admin?.username || '' }));
      setSalesSummary(salesRes);
      setGames(gamesRes.games || []);
      setCategories(catsRes.categories || []);
      setSettings(settingsRes.settings || {});
      applyTheme(settingsRes.settings?.site_theme);
    } catch (err) {
      if (err.status === 401) {
        setAuthToken('');
        navigate('/admin/login', { replace: true });
      } else {
        showToast(err.message || 'โหลดข้อมูลไม่สำเร็จ', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getAuthToken()) {
      navigate('/admin/login', { replace: true });
      return;
    }
    loadAllData();
  }, []);

  const handleLogout = () => {
    setAuthToken('');
    navigate('/admin/login', { replace: true });
  };

  const handleAddSale = async (payload) => {
    try {
      await api.createSale(payload);
      showToast('บันทึกยอดขายเรียบร้อยแล้ว');
      await loadAllData();
      return true;
    } catch (err) {
      showToast(err.message || 'บันทึกยอดขายไม่สำเร็จ', 'error');
      return false;
    }
  };

  const handleDeleteSale = (sale) => {
    askConfirm({
      title: 'ยืนยันการลบรายการยอดขาย?',
      message: `ต้องการลบรายการ "${sale.game_title}" (${formatBaht(sale.amount)}) ออกจากสถิติยอดขายใช่หรือไม่?`,
      confirmText: 'ลบรายการ',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await api.deleteSale(sale.id);
          showToast('ลบรายการยอดขายแล้ว');
          await loadAllData();
        } catch (err) {
          showToast(err.message || 'ลบรายการไม่สำเร็จ', 'error');
        }
      }
    });
  };

  // ==========================================
  // GAMES HANDLERS
  // ==========================================
  const openCreateGame = () => {
    setEditingGameId(null);
    setGameForm({
      ...EMPTY_GAME,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
      sort_order: games.length + 1
    });
    setGameModalOpen(true);
  };

  const openEditGame = (game) => {
    setEditingGameId(game.id);
    setGameForm({
      title: game.title || '',
      category_id: game.category_id ? String(game.category_id) : '',
      price: game.price ?? '',
      original_price: game.original_price ?? '',
      image_url: game.image_url || '',
      description: game.description || '',
      platform: game.platform || 'Steam',
      custom_contact_url: game.custom_contact_url || '',
      is_active: game.is_active ? 1 : 0,
      is_featured: game.is_featured ? 1 : 0,
      sort_order: game.sort_order ?? 0
    });
    setGameModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const data = await api.uploadImage(file);
      setGameForm((prev) => ({ ...prev, image_url: data.url }));
      showToast('อัปโหลดรูปภาพเรียบร้อยแล้ว');
    } catch (err) {
      showToast(err.message || 'อัปโหลดรูปไม่สำเร็จ', 'error');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const executeSaveGame = async () => {
    setSavingGame(true);
    try {
      const payload = {
        ...gameForm,
        category_id: gameForm.category_id ? Number(gameForm.category_id) : null,
        price: Number(gameForm.price),
        original_price: gameForm.original_price === '' ? null : Number(gameForm.original_price),
        sort_order: Number(gameForm.sort_order) || 0
      };

      if (editingGameId) {
        await api.updateGame(editingGameId, payload);
        showToast('แก้ไขข้อมูลเกมเรียบร้อยแล้ว');
      } else {
        await api.createGame(payload);
        showToast('เพิ่มเกมใหม่เรียบร้อยแล้ว');
      }
      setGameModalOpen(false);
      await loadAllData();
    } catch (err) {
      showToast(err.message || 'บันทึกเกมไม่สำเร็จ', 'error');
    } finally {
      setSavingGame(false);
    }
  };

  const handleSaveGame = (e) => {
    e.preventDefault();
    if (editingGameId) {
      askConfirm({
        title: 'ยืนยันการแก้ไขข้อมูลเกม?',
        message: `คุณต้องการบันทึกการเปลี่ยนแปลงของเกม "${gameForm.title}" ใช่หรือไม่?`,
        confirmText: 'ยืนยันแก้ไข',
        variant: 'warning',
        onConfirm: executeSaveGame
      });
    } else {
      executeSaveGame();
    }
  };

  const handleToggleGame = (game) => {
    askConfirm({
      title: game.is_active ? 'ยืนยันการซ่อนเกมจากหน้าร้าน?' : 'ยืนยันการเปิดแสดงเกม?',
      message: game.is_active
        ? `เกม "${game.title}" จะถูกซ่อนไม่ให้ลูกค้ามองเห็นชั่วคราว`
        : `เกม "${game.title}" จะกลับมาแสดงบนหน้าร้านทันที`,
      confirmText: game.is_active ? 'ซ่อนเกม' : 'เปิดแสดง',
      variant: 'warning',
      onConfirm: async () => {
        try {
          await api.toggleGame(game.id);
          showToast(
            game.is_active ? `ซ่อนเกม "${game.title}" แล้ว` : `เปิดแสดงเกม "${game.title}" แล้ว`
          );
          await loadAllData();
        } catch (err) {
          showToast(err.message || 'เปลี่ยนสถานะไม่สำเร็จ', 'error');
        }
      }
    });
  };

  const handleToggleFeatured = (game) => {
    askConfirm({
      title: game.is_featured ? 'นำเกมออกจากสไลด์ขายดี?' : 'เพิ่มเกมขึ้นสไลด์ขายดีประจำเดือน?',
      message: game.is_featured
        ? `ต้องการนำ "${game.title}" ออกจากสไลด์ 5 อันดับเกมขายดีประจำเดือนใช่หรือไม่?`
        : `ต้องการเพิ่ม "${game.title}" ไปโชว์ในสไลด์เกมขายดีประจำเดือนใช่หรือไม่?`,
      confirmText: game.is_featured ? 'นำออก' : 'เพิ่มขึ้นสไลด์',
      variant: 'warning',
      onConfirm: async () => {
        try {
          await api.toggleFeatured(game.id);
          showToast(
            game.is_featured
              ? `นำ "${game.title}" ออกจากสไลด์เกมฮิตแล้ว`
              : `เพิ่ม "${game.title}" ขึ้นสไลด์เกมฮิตแล้ว`
          );
          await loadAllData();
        } catch (err) {
          showToast(err.message || 'อัปเดตสถานะเกมฮิตไม่สำเร็จ', 'error');
        }
      }
    });
  };

  const handleDeleteGame = (game) => {
    askConfirm({
      title: 'ยืนยันการลบเกมถาวร?',
      message: `คุณกำลังจะลบเกม "${game.title}" ออกจากระบบ การลบไม่สามารถย้อนกลับได้`,
      confirmText: 'ลบเกมเลย',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await api.deleteGame(game.id);
          showToast(`ลบเกม "${game.title}" เรียบร้อยแล้ว`);
          await loadAllData();
        } catch (err) {
          showToast(err.message || 'ลบเกมไม่สำเร็จ', 'error');
        }
      }
    });
  };

  // ==========================================
  // CATEGORIES HANDLERS
  // ==========================================
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await api.createCategory({ name: catName.trim(), sort_order: Number(catOrder) || 0 });
      setCatName('');
      setCatOrder('0');
      showToast('เพิ่มหมวดหมู่เรียบร้อยแล้ว');
      await loadAllData();
    } catch (err) {
      showToast(err.message || 'เพิ่มหมวดหมู่ไม่สำเร็จ', 'error');
    }
  };

  const handleUpdateCategory = (e) => {
    e.preventDefault();
    if (!editingCat) return;
    askConfirm({
      title: 'ยืนยันการแก้ไขหมวดหมู่?',
      message: `ต้องการบันทึกชื่อหมวดหมู่เป็น "${editingCat.name}" ใช่หรือไม่?`,
      confirmText: 'ยืนยันแก้ไข',
      variant: 'warning',
      onConfirm: async () => {
        try {
          await api.updateCategory(editingCat.id, {
            name: editingCat.name,
            sort_order: Number(editingCat.sort_order) || 0
          });
          setEditingCat(null);
          showToast('อัปเดตหมวดหมู่เรียบร้อยแล้ว');
          await loadAllData();
        } catch (err) {
          showToast(err.message || 'แก้ไขหมวดหมู่ไม่สำเร็จ', 'error');
        }
      }
    });
  };

  const handleDeleteCategory = (cat) => {
    askConfirm({
      title: 'ยืนยันการลบหมวดหมู่?',
      message: `ต้องการลบหมวดหมู่ "${cat.name}" ใช่หรือไม่? (เกมในหมวดหมู่นี้จะไม่ถูกลบ)`,
      confirmText: 'ลบหมวดหมู่',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await api.deleteCategory(cat.id);
          showToast('ลบหมวดหมู่เรียบร้อยแล้ว');
          await loadAllData();
        } catch (err) {
          showToast(err.message || 'ลบหมวดหมู่ไม่สำเร็จ', 'error');
        }
      }
    });
  };

  // ==========================================
  // SETTINGS HANDLERS
  // ==========================================
  const updateSettingField = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (key === 'site_theme') {
      applyTheme(value);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const data = await api.uploadImage(file);
      updateSettingField('logo_url', data.url);
      showToast('อัปโหลดโลโก้ใหม่แล้ว กรุณากด "บันทึกการตั้งค่า" เพื่อยืนยัน');
    } catch (err) {
      showToast(err.message || 'อัปโหลดโลโก้ไม่สำเร็จ', 'error');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    askConfirm({
      title: 'ยืนยันการบันทึกตั้งค่าเว็บไซต์?',
      message: 'การเปลี่ยนแปลงชื่อร้าน ธีมสี ข้อความ และช่องทางแชท จะอัปเดตขึ้นหน้าร้านทันที',
      confirmText: 'บันทึกเลย',
      variant: 'warning',
      onConfirm: async () => {
        setSavingSettings(true);
        try {
          const res = await api.updateSettings(settings);
          setSettings(res.settings);
          showToast('บันทึกการตั้งค่าเว็บไซต์เรียบร้อยแล้ว');
        } catch (err) {
          showToast(err.message || 'บันทึกการตั้งค่าไม่สำเร็จ', 'error');
        } finally {
          setSavingSettings(false);
        }
      }
    });
  };

  // ==========================================
  // ACCOUNT HANDLERS
  // ==========================================
  const handleSaveAccount = (e) => {
    e.preventDefault();
    if (accForm.newPassword && accForm.newPassword !== accForm.confirmPassword) {
      showToast('รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน', 'error');
      return;
    }
    askConfirm({
      title: 'ยืนยันการเปลี่ยนข้อมูลบัญชีแอดมิน?',
      message: 'กรุณาจดจำชื่อผู้ใช้และรหัสผ่านใหม่ไว้สำหรับเข้าสู่ระบบครั้งถัดไป',
      confirmText: 'ยืนยันอัปเดต',
      variant: 'warning',
      onConfirm: async () => {
        setSavingAccount(true);
        try {
          const res = await api.updateCredentials({
            currentPassword: accForm.currentPassword,
            newUsername: accForm.newUsername,
            newPassword: accForm.newPassword || undefined
          });
          setAuthToken(res.token);
          setAdminUser(res.admin);
          setAccForm({
            currentPassword: '',
            newUsername: res.admin.username,
            newPassword: '',
            confirmPassword: ''
          });
          showToast('อัปเดตบัญชีแอดมินเรียบร้อยแล้ว');
        } catch (err) {
          showToast(err.message || 'อัปเดตบัญชีไม่สำเร็จ', 'error');
        } finally {
          setSavingAccount(false);
        }
      }
    });
  };

  const filteredGames = games.filter((g) => {
    const q = gameSearch.trim().toLowerCase();
    const matchQ = !q || g.title.toLowerCase().includes(q);
    const matchCat =
      gameCatFilter === 'all' || String(g.category_id || '') === String(gameCatFilter);
    return matchQ && matchCat;
  });

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-slate-400">
        กำลังโหลดข้อมูลหลังบ้าน...
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'แดชบอร์ดยอดขาย', icon: LayoutDashboard },
    { id: 'games', label: `จัดการเกม (${games.length})`, icon: Gamepad2 },
    { id: 'categories', label: `หมวดหมู่ (${categories.length})`, icon: Tags },
    { id: 'settings', label: 'ตั้งค่าเว็บไซต์ทั้งหมด', icon: Settings },
    { id: 'account', label: 'บัญชีแอดมิน', icon: Shield }
  ];

  const previewDiscount = getDiscountPercent(gameForm.price, gameForm.original_price);

  return (
    <div className="flex min-h-screen bg-[#09090B] text-zinc-100">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl ${
            toast.type === 'error'
              ? 'border-rose-500/40 bg-rose-950/90 text-rose-200'
              : 'border-emerald-500/40 bg-emerald-950/90 text-emerald-200'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 text-rose-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.06] bg-[#0D0D11] md:flex">
        <div className="flex h-16 items-center gap-3 border-b border-white/[0.06] px-5">
          <div className="logo-luxury-frame h-10 w-10 shrink-0 rounded-xl">
            <div className="logo-luxury-inner rounded-[10px]">
              <img
                src={resolveImageUrl(settings.logo_url || '/logo.jpg')}
                alt="WAnTeD SHOP"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-wide">
              <span className="text-white">{settings.shop_name_primary || 'WAnTeD'}</span>{' '}
              <span className="brand-text-shimmer">{settings.shop_name_accent || 'SHOP'}</span>
            </div>
            <div className="text-[11px] text-zinc-500">Admin Back-Office</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                activeTab === id
                  ? 'bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/30'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="space-y-2 border-t border-white/[0.06] p-3">
          <Link
            to="/"
            target="_blank"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5 text-amber-400" />
            <span>เปิดดูหน้าร้าน</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-400 transition hover:bg-rose-500/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>ออกจากระบบ ({adminUser?.username})</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="flex items-center justify-between border-b border-white/[0.06] bg-[#0D0D11] px-4 py-3 md:hidden">
          <span className="font-extrabold">
            <span className="text-white">{settings.shop_name_primary || 'Game Esy'}</span>{' '}
            <span className="brand-text-shimmer">ADMIN</span>
          </span>
          <div className="flex items-center gap-2">
            <Link to="/" className="rounded-lg bg-white/5 px-2.5 py-1.5 text-xs text-cyan-300">
              หน้าร้าน
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300"
            >
              ออก
            </button>
          </div>
        </header>

        {/* Mobile Nav Pills */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-white/[0.06] bg-[#0D0D11] px-4 py-2 md:hidden">
          {navItems.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                activeTab === id ? 'bg-amber-400 text-slate-950' : 'bg-white/5 text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8">
          {/* ================= TAB 1: SALES DASHBOARD ================= */}
          {activeTab === 'dashboard' && (
            <SalesDashboard
              salesSummary={salesSummary}
              games={games}
              onAddSale={handleAddSale}
              onDeleteSale={handleDeleteSale}
            />
          )}

          {/* ================= TAB 2: GAMES MANAGER ================= */}
          {activeTab === 'games' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-white">จัดการเกมทั้งหมด</h1>
                  <p className="text-sm text-slate-400">
                    เพิ่ม แก้ไข ราคา ส่วนลด อัปโหลดรูปปก หรือเปิด/ปิดการแสดงผลหน้าร้าน
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateGame}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
                >
                  <Plus className="h-4 w-4" />
                  <span>เพิ่มเกมใหม่</span>
                </button>
              </div>

              {/* Filter Bar */}
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={gameSearch}
                    onChange={(e) => setGameSearch(e.target.value)}
                    placeholder="ค้นหาชื่อเกม..."
                    className="w-full rounded-xl border border-white/10 bg-[#121216] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>
                <select
                  value={gameCatFilter}
                  onChange={(e) => setGameCatFilter(e.target.value)}
                  className="rounded-xl border border-white/10 bg-[#121216] px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                >
                  <option value="all">ทุกหมวดหมู่</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Games Table */}
              <div className="overflow-x-auto rounded-2xl border border-white/[0.07] bg-[#121216]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/[0.06] bg-[#0D0D11] text-xs uppercase text-slate-400">
                    <tr>
                      <th className="px-4 py-3">เกม</th>
                      <th className="px-4 py-3">หมวดหมู่</th>
                      <th className="px-4 py-3">ราคา</th>
                      <th className="px-4 py-3 text-center">คลิกแชท</th>
                      <th className="px-4 py-3 text-center">สไลด์ฮิต</th>
                      <th className="px-4 py-3 text-center">สถานะ</th>
                      <th className="px-4 py-3 text-right">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {filteredGames.map((game) => {
                      const pct = getDiscountPercent(game.price, game.original_price);
                      return (
                        <tr key={game.id} className="hover:bg-white/[0.02]">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              {game.image_url ? (
                                <img
                                  src={resolveImageUrl(game.image_url)}
                                  alt={game.title}
                                  className="h-11 w-20 shrink-0 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="flex h-11 w-20 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-600">
                                  <Gamepad2 className="h-5 w-5" />
                                </div>
                              )}
                              <div>
                                <div className="font-semibold text-white">{game.title}</div>
                                <div className="text-xs text-slate-500">
                                  {game.platform} · ลำดับ #{game.sort_order}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-lg bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300">
                              {game.category_name || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-amber-400">
                              {formatBaht(game.price)}
                            </div>
                            {pct && (
                              <div className="flex items-center gap-1.5 text-xs">
                                <span className="text-slate-500 line-through">
                                  {formatBaht(game.original_price)}
                                </span>
                                <span className="rounded bg-[#A3E635]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#A3E635]">
                                  -{pct}%
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center text-xs font-semibold text-slate-300">
                            {game.click_count}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleFeatured(game)}
                              title="เปิด/ปิด การแสดงในสไลด์เกมฮิต"
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                                game.is_featured
                                  ? 'bg-amber-400/20 text-amber-400 ring-1 ring-amber-400/40'
                                  : 'bg-white/5 text-slate-500 hover:bg-white/10 hover:text-slate-300'
                              }`}
                            >
                              <Flame className={`h-3 w-3 ${game.is_featured ? 'fill-amber-400' : ''}`} />
                              <span>{game.is_featured ? 'เกมฮิต' : 'ปกติ'}</span>
                            </button>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleGame(game)}
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                                game.is_active
                                  ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                                  : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                              }`}
                            >
                              {game.is_active ? (
                                <>
                                  <Eye className="h-3 w-3" /> แสดงอยู่
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-3 w-3" /> ซ่อนไว้
                                </>
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditGame(game)}
                                className="rounded-lg bg-white/5 p-2 text-slate-300 transition hover:bg-cyan-500/20 hover:text-amber-400"
                                title="แก้ไข"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteGame(game)}
                                className="rounded-lg bg-white/5 p-2 text-slate-300 transition hover:bg-rose-500/20 hover:text-rose-400"
                                title="ลบ"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filteredGames.length === 0 && (
                  <div className="py-12 text-center text-sm text-slate-500">ไม่พบรายการเกม</div>
                )}
              </div>
            </div>
          )}

          {/* ================= TAB 3: CATEGORIES MANAGER ================= */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-white">จัดการหมวดหมู่เกม</h1>
                <p className="text-sm text-slate-400">
                  เพิ่ม แก้ไข หรือจัดลำดับปุ่มหมวดหมู่ที่แสดงบนหน้าร้าน
                </p>
              </div>

              <form
                onSubmit={handleAddCategory}
                className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-[#121216] p-5 sm:flex-row sm:items-end"
              >
                <div className="flex-1">
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    ชื่อหมวดหมู่ใหม่
                  </label>
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="เช่น Racing, FPS, Co-op"
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>
                <div className="w-full sm:w-32">
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    ลำดับแสดงผล
                  </label>
                  <input
                    type="number"
                    value={catOrder}
                    onChange={(e) => setCatOrder(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300"
                >
                  <Plus className="h-4 w-4" />
                  <span>เพิ่มหมวดหมู่</span>
                </button>
              </form>

              <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#121216]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/[0.06] bg-[#0D0D11] text-xs uppercase text-slate-400">
                    <tr>
                      <th className="px-4 py-3">ชื่อหมวดหมู่</th>
                      <th className="px-4 py-3">Slug</th>
                      <th className="px-4 py-3 text-center">ลำดับ</th>
                      <th className="px-4 py-3 text-center">จำนวนเกม</th>
                      <th className="px-4 py-3 text-right">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {categories.map((cat) => (
                      <tr key={cat.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3 font-semibold text-white">
                          {editingCat?.id === cat.id ? (
                            <input
                              type="text"
                              value={editingCat.name}
                              onChange={(e) =>
                                setEditingCat({ ...editingCat, name: e.target.value })
                              }
                              className="rounded-lg border border-cyan-400/50 bg-[#09090B] px-2.5 py-1 text-sm text-white outline-none"
                            />
                          ) : (
                            cat.name
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400">{cat.slug}</td>
                        <td className="px-4 py-3 text-center">
                          {editingCat?.id === cat.id ? (
                            <input
                              type="number"
                              value={editingCat.sort_order}
                              onChange={(e) =>
                                setEditingCat({ ...editingCat, sort_order: e.target.value })
                              }
                              className="w-20 rounded-lg border border-cyan-400/50 bg-[#09090B] px-2 py-1 text-center text-sm text-white outline-none"
                            />
                          ) : (
                            cat.sort_order
                          )}
                        </td>
                        <td className="px-4 py-3 text-center text-xs text-amber-400">
                          {cat.game_count} เกม
                        </td>
                        <td className="px-4 py-3 text-right">
                          {editingCat?.id === cat.id ? (
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                onClick={handleUpdateCategory}
                                className="rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
                              >
                                บันทึก
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCat(null)}
                                className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-slate-400 hover:bg-white/10"
                              >
                                ยกเลิก
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingCat({ ...cat })}
                                className="rounded-lg bg-white/5 p-2 text-slate-300 hover:bg-cyan-500/20 hover:text-amber-400"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(cat)}
                                className="rounded-lg bg-white/5 p-2 text-slate-300 hover:bg-rose-500/20 hover:text-rose-400"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 4: ALL-IN-ONE SITE SETTINGS ================= */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-white">ตั้งค่าเว็บไซต์ทั้งหมด</h1>
                  <p className="text-sm text-slate-400">
                    แก้ไขชื่อร้าน แบนเนอร์ ข้อความ ช่องทางติดต่อแชท และข้อความท้ายเว็บได้ทั้งหมด
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>{savingSettings ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}</span>
                </button>
              </div>

              {/* Section 0: Theme Switcher */}
              <div className="space-y-4 rounded-2xl border border-white/[0.07] bg-[#121216] p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Palette className="h-5 w-5 text-amber-400" />
                    <h2 className="text-base font-bold text-white">
                      ธีมสีเว็บไซต์ (เปลี่ยนได้ตลอดเวลา)
                    </h2>
                  </div>
                  <span className="text-xs text-zinc-400">กดเลือกแล้วกด "บันทึกการตั้งค่า"</span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {THEME_PRESETS.map((theme) => {
                    const selected = (settings.site_theme || 'obsidian-gold') === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => updateSettingField('site_theme', theme.id)}
                        className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                          selected
                            ? 'border-amber-400 bg-white/[0.07] ring-1 ring-amber-400/50'
                            : 'border-white/10 bg-[#09090B] hover:border-white/25 hover:bg-white/[0.03]'
                        }`}
                      >
                        <div className="mb-3 flex items-center gap-1.5">
                          {theme.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="h-5 w-5 rounded-full border border-white/20 shadow"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                        <div className="text-xs font-bold text-white">{theme.name}</div>
                        <div className="mt-0.5 text-[10px] leading-snug text-zinc-400">
                          {theme.subtitle}
                        </div>
                        {selected && (
                          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                            <CheckCircle2 className="h-3 w-3" /> กำลังใช้งาน
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 1: Brand & Hero */}
              <div className="space-y-4 rounded-2xl border border-white/[0.07] bg-[#121216] p-6">
                <h2 className="text-base font-bold text-amber-400">1. โลโก้ แบรนด์ และแบนเนอร์หน้าร้าน</h2>

                {/* Logo Uploader & Live Preview */}
                <div className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#09090B] p-4 sm:flex-row sm:items-center">
                  <div className="logo-luxury-frame h-16 w-16 shrink-0 rounded-2xl">
                    <div className="logo-luxury-inner rounded-[14px]">
                      <img
                        src={resolveImageUrl(settings.logo_url || '/logo.jpg')}
                        alt="Logo Preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="text-xs font-semibold text-zinc-200">
                      โลโก้ร้านค้า (อัปโหลดรูปใหม่ หรือวาง URL รูปภาพได้ตลอด)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={settings.logo_url || ''}
                        onChange={(e) => updateSettingField('logo_url', e.target.value)}
                        placeholder="/logo.jpg หรือ https://..."
                        className="min-w-[180px] flex-1 rounded-xl border border-white/10 bg-[#121216] px-3 py-2 text-xs text-white outline-none focus:border-amber-400/60"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-300">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{uploadingLogo ? 'กำลังอัปโหลด...' : 'อัปโหลดโลโก้'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                      {settings.logo_url && settings.logo_url !== '/logo.jpg' && (
                        <button
                          type="button"
                          onClick={() => updateSettingField('logo_url', '/logo.jpg')}
                          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-white/10"
                        >
                          ใช้โลโก้เดิม
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      ชื่อร้าน (ส่วนสีขาว)
                    </label>
                    <input
                      type="text"
                      value={settings.shop_name_primary || ''}
                      onChange={(e) => updateSettingField('shop_name_primary', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      ชื่อร้าน (ส่วนไฮไลท์สีฟ้า)
                    </label>
                    <input
                      type="text"
                      value={settings.shop_name_accent || ''}
                      onChange={(e) => updateSettingField('shop_name_accent', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      หัวข้อ Hero (สีขาว)
                    </label>
                    <input
                      type="text"
                      value={settings.hero_title_primary || ''}
                      onChange={(e) => updateSettingField('hero_title_primary', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      หัวข้อ Hero (ไฮไลท์สีฟ้า)
                    </label>
                    <input
                      type="text"
                      value={settings.hero_title_accent || ''}
                      onChange={(e) => updateSettingField('hero_title_accent', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-slate-300">คำอธิบายใต้หัวข้อ</label>
                  <textarea
                    rows={2}
                    value={settings.hero_subtitle || ''}
                    onChange={(e) => updateSettingField('hero_subtitle', e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-slate-300">
                    ป้ายประกาศพิเศษ (เว้นว่างได้หากไม่ใช้)
                  </label>
                  <input
                    type="text"
                    value={settings.announcement_text || ''}
                    onChange={(e) => updateSettingField('announcement_text', e.target.value)}
                    placeholder="เช่น โปรโมชั่นเปิดร้านใหม่ ลดสูงสุด 58%!"
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">จุดเด่นที่ 1</label>
                    <input
                      type="text"
                      value={settings.trust_badge_1 || ''}
                      onChange={(e) => updateSettingField('trust_badge_1', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">จุดเด่นที่ 2</label>
                    <input
                      type="text"
                      value={settings.trust_badge_2 || ''}
                      onChange={(e) => updateSettingField('trust_badge_2', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">จุดเด่นที่ 3</label>
                    <input
                      type="text"
                      value={settings.trust_badge_3 || ''}
                      onChange={(e) => updateSettingField('trust_badge_3', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Contact / Chat Channels */}
              <div className="space-y-4 rounded-2xl border border-white/[0.07] bg-[#121216] p-6">
                <h2 className="text-base font-bold text-rose-500">
                  2. ช่องทางติดต่อแชท (สำหรับลูกค้าทักซื้อเกม)
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      ชื่อแพลตฟอร์มแชทหลัก (เช่น TikTok, Line, Facebook)
                    </label>
                    <input
                      type="text"
                      value={settings.contact_platform || ''}
                      onChange={(e) => updateSettingField('contact_platform', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      ชื่อแอคเคานต์ / ID ร้าน
                    </label>
                    <input
                      type="text"
                      value={settings.contact_handle || ''}
                      onChange={(e) => updateSettingField('contact_handle', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      ข้อความปุ่มแชทมุมขวาบน
                    </label>
                    <input
                      type="text"
                      value={settings.contact_button_label || ''}
                      onChange={(e) => updateSettingField('contact_button_label', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      ลิงก์แชทหลัก (URL)
                    </label>
                    <input
                      type="url"
                      value={settings.contact_url || ''}
                      onChange={(e) => updateSettingField('contact_url', e.target.value)}
                      placeholder="https://www.tiktok.com/@..."
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      ชื่อช่องทางสำรอง (เช่น Line Official / Discord)
                    </label>
                    <input
                      type="text"
                      value={settings.contact_secondary_label || ''}
                      onChange={(e) =>
                        updateSettingField('contact_secondary_label', e.target.value)
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      ลิงก์ช่องทางสำรอง (เว้นว่างถ้าไม่แสดง)
                    </label>
                    <input
                      type="url"
                      value={settings.contact_secondary_url || ''}
                      onChange={(e) => updateSettingField('contact_secondary_url', e.target.value)}
                      placeholder="https://lin.ee/..."
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      ข้อความปุ่มซื้อบนการ์ดเกม
                    </label>
                    <input
                      type="text"
                      value={settings.buy_button_label || ''}
                      onChange={(e) => updateSettingField('buy_button_label', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      เทมเพลตข้อความสั่งซื้อ (ใช้ {'{title}'}, {'{price}'})
                    </label>
                    <input
                      type="text"
                      value={settings.chat_message_template || ''}
                      onChange={(e) => updateSettingField('chat_message_template', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Monthly Best Sellers Slider */}
              <div className="space-y-4 rounded-2xl border border-white/[0.07] bg-[#121216] p-6">
                <h2 className="text-base font-bold text-amber-400">
                  3. สไลด์เกมขายดีประจำเดือน (อัปเดตได้ทุกเดือน)
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      หัวข้อโซนสไลด์
                    </label>
                    <input
                      type="text"
                      value={settings.monthly_top_title || ''}
                      onChange={(e) => updateSettingField('monthly_top_title', e.target.value)}
                      placeholder="5 อันดับเกมขายดีประจำเดือน"
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">
                      ป้ายระบุเดือน (เปลี่ยนได้ทุกเดือน)
                    </label>
                    <input
                      type="text"
                      value={settings.monthly_top_month || ''}
                      onChange={(e) => updateSettingField('monthly_top_month', e.target.value)}
                      placeholder="เช่น ประจำเดือนธันวาคม 2569"
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs text-slate-300">
                      คำอธิบายย่อยใต้หัวข้อสไลด์
                    </label>
                    <input
                      type="text"
                      value={settings.monthly_top_subtitle || ''}
                      onChange={(e) => updateSettingField('monthly_top_subtitle', e.target.value)}
                      placeholder="อัปเดตอันดับเกมที่ถูกซื้อมากที่สุดใหม่ทุกเดือน"
                      className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Footer */}
              <div className="space-y-4 rounded-2xl border border-white/[0.07] bg-[#121216] p-6">
                <h2 className="text-base font-bold text-slate-200">4. ส่วนท้ายเว็บไซต์ (Footer)</h2>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-300">ข้อความท้ายเว็บ</label>
                  <input
                    type="text"
                    value={settings.footer_text || ''}
                    onChange={(e) => updateSettingField('footer_text', e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>
              </div>
            </form>
          )}

          {/* ================= TAB 5: ACCOUNT SECURITY ================= */}
          {activeTab === 'account' && (
            <form onSubmit={handleSaveAccount} className="max-w-lg space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-white">บัญชีแอดมิน</h1>
                <p className="text-sm text-slate-400">
                  เปลี่ยนชื่อผู้ใช้หรือรหัสผ่านสำหรับเข้าสู่ระบบจัดการหลังบ้าน
                </p>
              </div>

              <div className="space-y-4 rounded-2xl border border-white/[0.07] bg-[#121216] p-6">
                <div>
                  <label className="mb-1.5 block text-xs text-slate-300">ชื่อผู้ใช้ (Username)</label>
                  <input
                    type="text"
                    required
                    value={accForm.newUsername}
                    onChange={(e) => setAccForm({ ...accForm, newUsername: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-300">
                    รหัสผ่านปัจจุบัน (จำเป็นต้องกรอกเพื่อยืนยัน)
                  </label>
                  <input
                    type="password"
                    required
                    value={accForm.currentPassword}
                    onChange={(e) => setAccForm({ ...accForm, currentPassword: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-300">
                    รหัสผ่านใหม่ (เว้นว่างหากไม่ต้องการเปลี่ยน)
                  </label>
                  <input
                    type="password"
                    value={accForm.newPassword}
                    onChange={(e) => setAccForm({ ...accForm, newPassword: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-300">ยืนยันรหัสผ่านใหม่</label>
                  <input
                    type="password"
                    value={accForm.confirmPassword}
                    onChange={(e) => setAccForm({ ...accForm, confirmPassword: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingAccount}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>{savingAccount ? 'กำลังบันทึก...' : 'อัปเดตบัญชีแอดมิน'}</span>
                </button>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* ================= ADD / EDIT GAME MODAL ================= */}
      {gameModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setGameModalOpen(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#121216] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {editingGameId ? 'แก้ไขข้อมูลเกม' : 'เพิ่มเกมใหม่'}
              </h2>
              <button
                type="button"
                onClick={() => setGameModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGame} className="space-y-4">
              {/* Image Preview & Upload */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  รูปปกเกม (อัปโหลดจากเครื่อง หรือวาง URL)
                </label>
                <div className="relative mb-2.5 aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-[#09090B]">
                  {gameForm.image_url ? (
                    <img
                      src={resolveImageUrl(gameForm.image_url)}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-600">
                      ยังไม่มีรูปภาพ
                    </div>
                  )}
                  {previewDiscount && (
                    <span className="absolute left-3 top-3 rounded-lg bg-[#A3E635] px-2 py-0.5 text-xs font-extrabold text-slate-950">
                      -{previewDiscount}%
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={gameForm.image_url}
                    onChange={(e) => setGameForm({ ...gameForm, image_url: e.target.value })}
                    placeholder="https://... หรือกดอัปโหลดรูป"
                    className="flex-1 rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2 text-xs text-white outline-none focus:border-amber-400/60"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/15">
                    <Upload className="h-3.5 w-3.5 text-amber-400" />
                    <span>{uploadingImg ? 'กำลังอัป...' : 'อัปโหลดรูป'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs text-slate-300">ชื่อเกม *</label>
                  <input
                    type="text"
                    required
                    value={gameForm.title}
                    onChange={(e) => setGameForm({ ...gameForm, title: e.target.value })}
                    placeholder="เช่น Elden Ring"
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-slate-300">หมวดหมู่</label>
                  <select
                    value={gameForm.category_id}
                    onChange={(e) => setGameForm({ ...gameForm, category_id: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  >
                    <option value="">-- ไม่ระบุ --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-slate-300">แพลตฟอร์ม</label>
                  <input
                    type="text"
                    value={gameForm.platform}
                    onChange={(e) => setGameForm({ ...gameForm, platform: e.target.value })}
                    placeholder="Steam"
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-slate-300">ราคาขาย (บาท) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={gameForm.price}
                    onChange={(e) => setGameForm({ ...gameForm, price: e.target.value })}
                    placeholder="1290"
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-slate-300">
                    ราคาเต็มก่อนลด (ไม่บังคับ)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={gameForm.original_price}
                    onChange={(e) => setGameForm({ ...gameForm, original_price: e.target.value })}
                    placeholder="1590 (ระบบคำนวณ % ลดให้อัตโนมัติ)"
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-slate-300">ลำดับการแสดงผล</label>
                  <input
                    type="number"
                    value={gameForm.sort_order}
                    onChange={(e) => setGameForm({ ...gameForm, sort_order: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>

                <div className="flex flex-col justify-end gap-2 pb-1">
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-200">
                    <input
                      type="checkbox"
                      checked={Boolean(gameForm.is_active)}
                      onChange={(e) =>
                        setGameForm({ ...gameForm, is_active: e.target.checked ? 1 : 0 })
                      }
                      className="h-4 w-4 accent-amber-400"
                    />
                    <span>เปิดแสดงเกมนี้บนหน้าร้าน</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-amber-300">
                    <input
                      type="checkbox"
                      checked={Boolean(gameForm.is_featured)}
                      onChange={(e) =>
                        setGameForm({ ...gameForm, is_featured: e.target.checked ? 1 : 0 })
                      }
                      className="h-4 w-4 accent-amber-400"
                    />
                    <span>แสดงในสไลด์เกมฮิต (Hot Slider)</span>
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs text-slate-300">
                    รายละเอียดเกม (แสดงในหน้าต่างสั่งซื้อ)
                  </label>
                  <textarea
                    rows={2}
                    value={gameForm.description}
                    onChange={(e) => setGameForm({ ...gameForm, description: e.target.value })}
                    placeholder="เช่น ส่งเป็น Steam Gift แท้ 100% รอรับได้ทันที"
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs text-slate-300">
                    ลิงก์แชทเฉพาะเกมนี้ (เว้นว่างเพื่อใช้ลิงก์แชทหลักของร้าน)
                  </label>
                  <input
                    type="url"
                    value={gameForm.custom_contact_url}
                    onChange={(e) =>
                      setGameForm({ ...gameForm, custom_contact_url: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setGameModalOpen(false)}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/5"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={savingGame}
                  className="rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
                >
                  {savingGame ? 'กำลังบันทึก...' : editingGameId ? 'บันทึกการแก้ไข' : 'เพิ่มเกม'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ================= GLOBAL CONFIRMATION POPUP ================= */}
      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        variant={confirmState.variant}
        loading={confirmLoading}
        onConfirm={runConfirmedAction}
        onCancel={closeConfirm}
      />
    </div>
  );
}


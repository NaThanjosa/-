import React, { useState } from 'react';
import { Plus, Trash2, X, Wallet, TrendingUp, CalendarDays, BarChart3 } from 'lucide-react';
import { formatBaht } from './GameCard.jsx';

const THAI_MONTHS = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.'
];

function formatThaiShortDate(isoDate, isToday) {
  if (isToday) return 'วันนี้';
  const parts = String(isoDate || '').split('-');
  if (parts.length !== 3) return isoDate;
  const day = Number(parts[2]);
  const monthIdx = Number(parts[1]) - 1;
  return `${day} ${THAI_MONTHS[monthIdx] || ''}`;
}

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function SalesDashboard({ salesSummary, games, onAddSale, onDeleteSale }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [soldAt, setSoldAt] = useState(getTodayIso());
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  if (!salesSummary) return null;

  const { today, last7Days, allTime, dailyChart = [], recentSales = [] } = salesSummary;
  const maxAmount = Math.max(...dailyChart.map((d) => Number(d.amount || 0)), 1);

  const openModal = () => {
    const firstGame = games[0];
    setSelectedGameId(firstGame ? String(firstGame.id) : '');
    setCustomTitle(firstGame ? firstGame.title : '');
    setUnitPrice(firstGame ? String(firstGame.price) : '');
    setQuantity('1');
    setSoldAt(getTodayIso());
    setNote('');
    setModalOpen(true);
  };

  const handleSelectGame = (val) => {
    setSelectedGameId(val);
    const found = games.find((g) => String(g.id) === val);
    if (found) {
      setCustomTitle(found.title);
      setUnitPrice(String(found.price));
    }
  };

  const computedTotal =
    Math.max(0, Number(unitPrice) || 0) * Math.max(1, Math.floor(Number(quantity) || 1));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const ok = await onAddSale({
        game_id: selectedGameId ? Number(selectedGameId) : null,
        game_title: customTitle.trim(),
        unit_price: Number(unitPrice) || 0,
        quantity: Math.max(1, Math.floor(Number(quantity) || 1)),
        sold_at: soldAt,
        note: note.trim()
      });
      if (ok) setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">แดชบอร์ดยอดขาย</h1>
          <p className="text-sm text-zinc-400">สรุปยอดขายและกราฟรายวันแบบดูง่าย ไม่ซับซ้อน</p>
        </div>
        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-zinc-950 shadow-[0_0_20px_rgba(251,191,36,0.28)] transition hover:bg-amber-300 active:scale-95"
        >
          <Plus className="h-4 w-4" />
          <span>บันทึกยอดขาย</span>
        </button>
      </div>

      {/* 3 Simple Sales KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.07] bg-[#121216] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">ยอดขายวันนี้</span>
            <CalendarDays className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2.5 text-3xl font-extrabold text-amber-400">
            {formatBaht(today.amount)}
          </div>
          <div className="mt-1 text-xs text-zinc-500">ขายได้ {today.quantity} เกม</div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#121216] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">ยอดขาย 7 วันล่าสุด</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2.5 text-3xl font-extrabold text-white">
            {formatBaht(last7Days.amount)}
          </div>
          <div className="mt-1 text-xs text-zinc-500">รวม {last7Days.quantity} เกม</div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#121216] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">ยอดขายรวมทั้งหมด</span>
            <Wallet className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2.5 text-3xl font-extrabold text-emerald-400">
            {formatBaht(allTime.amount)}
          </div>
          <div className="mt-1 text-xs text-zinc-500">รวมทั้งหมด {allTime.quantity} เกม</div>
        </div>
      </div>

      {/* Clean 7-Day Sales Bar Chart */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#121216] p-5 sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">กราฟยอดขาย 7 วันล่าสุด</h2>
              <p className="text-xs text-zinc-500">
                รวม 7 วัน: <span className="font-semibold text-amber-400">{formatBaht(last7Days.amount)}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="grid min-w-[440px] grid-cols-7 items-end gap-3 pt-6 sm:gap-5">
            {dailyChart.map((day, idx) => {
              const isToday = idx === dailyChart.length - 1;
              const pct = day.amount > 0 ? Math.max(8, Math.round((day.amount / maxAmount) * 100)) : 2;
              return (
                <div key={day.date} className="group flex flex-col items-center">
                  {/* Exact Value Above Bar */}
                  <div
                    className={`mb-2 text-[11px] font-bold sm:text-xs ${
                      day.amount > 0
                        ? isToday
                          ? 'text-amber-400'
                          : 'text-zinc-300'
                        : 'text-zinc-600'
                    }`}
                  >
                    {day.amount > 0 ? formatBaht(day.amount) : '฿0'}
                  </div>

                  {/* Bar Track */}
                  <div className="flex h-44 w-full max-w-[52px] items-end justify-center rounded-xl bg-white/[0.03] p-1">
                    <div
                      style={{ height: `${pct}%` }}
                      title={`${day.date} • ${formatBaht(day.amount)} (${day.quantity} เกม)`}
                      className={`w-full rounded-lg transition-all duration-500 ${
                        day.amount > 0
                          ? isToday
                            ? 'bg-gradient-to-t from-rose-600 to-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.3)]'
                            : 'bg-gradient-to-t from-amber-500/70 to-amber-300/90 group-hover:brightness-110'
                          : 'bg-zinc-800/70'
                      }`}
                    />
                  </div>

                  {/* Date Label */}
                  <div
                    className={`mt-2.5 text-center text-xs font-medium ${
                      isToday ? 'font-bold text-amber-400' : 'text-zinc-400'
                    }`}
                  >
                    {formatThaiShortDate(day.date, isToday)}
                  </div>
                  <div className="text-[10px] text-zinc-500">{day.quantity} เกม</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compact Recent Sales List */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#121216] p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">รายการขายล่าสุด</h2>
          <span className="text-xs text-zinc-500">แสดง {recentSales.length} รายการล่าสุด</span>
        </div>

        {recentSales.length === 0 ? (
          <p className="py-8 text-center text-xs text-zinc-500">
            ยังไม่มีรายการยอดขาย กดปุ่ม "+ บันทึกยอดขาย" ด้านบนเพื่อเริ่มบันทึก
          </p>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {recentSales.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold text-zinc-100">{item.game_title}</div>
                  <div className="text-xs text-zinc-500">
                    {item.sold_at} · {formatBaht(item.unit_price)} × {item.quantity}
                    {item.note ? ` · ${item.note}` : ''}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-extrabold text-amber-400">{formatBaht(item.amount)}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteSale(item)}
                    title="ลบรายการนี้"
                    className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-rose-500/15 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Sale Modal */}
      {modalOpen && (
        <div
          className="animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-modal-pop w-full max-w-md rounded-2xl border border-white/10 bg-[#121216] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">บันทึกยอดขายใหม่</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">เลือกเกมจากร้าน</label>
                <select
                  value={selectedGameId}
                  onChange={(e) => handleSelectGame(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                >
                  <option value="">-- พิมพ์ชื่อเกมเอง --</option>
                  {games.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title} ({formatBaht(g.price)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-zinc-300">ชื่อเกม *</label>
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="ระบุชื่อเกมที่ขาย"
                  className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs text-zinc-300">ราคาต่อเกม (บาท) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-zinc-300">จำนวน (เกม) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs text-zinc-300">วันที่ขาย</label>
                  <input
                    type="date"
                    required
                    value={soldAt}
                    onChange={(e) => setSoldAt(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-zinc-300">หมายเหตุ (ไม่บังคับ)</label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="เช่น โอนผ่าน TikTok"
                    className="w-full rounded-xl border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </div>
              </div>

              {/* Exact Live Calculated Total */}
              <div className="flex items-center justify-between rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3">
                <span className="text-xs font-medium text-amber-200">ยอดสุทธิที่คำนวณได้</span>
                <span className="text-xl font-extrabold text-amber-400">
                  {formatBaht(computedTotal)}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-white/5"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-bold text-zinc-950 hover:bg-amber-300 disabled:opacity-60"
                >
                  {saving ? 'กำลังบันทึก...' : 'บันทึกยอดขาย'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export default function ConfirmModal({
  open,
  title,
  message,
  confirmText = 'ยืนยันทำรายการ',
  cancelText = 'ยกเลิก',
  variant = 'warning', // 'warning' | 'danger'
  loading = false,
  onConfirm,
  onCancel
}) {
  if (!open) return null;

  const isDanger = variant === 'danger';

  return (
    <div
      className="animate-backdrop-fade fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={() => !loading && onCancel?.()}
    >
      <div
        className={`animate-modal-pop relative w-full max-w-sm overflow-hidden rounded-2xl border bg-[#121216] p-6 shadow-2xl ${
          isDanger ? 'border-rose-500/35' : 'border-amber-400/35'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          disabled={loading}
          onClick={onCancel}
          className="absolute right-3 top-3 rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
              isDanger
                ? 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/35'
                : 'bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/35'
            }`}
          >
            {isDanger ? <Trash2 className="h-6 w-6" /> : <AlertTriangle className="h-6 w-6" />}
          </div>

          <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
          {message && (
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">{message}</p>
          )}
        </div>

        <div className="mt-6 flex items-center gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-semibold text-zinc-300 transition hover:bg-white/10 disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`flex-1 rounded-xl py-2.5 text-xs font-bold transition disabled:opacity-50 ${
              isDanger
                ? 'bg-rose-600 text-white shadow-[0_4px_18px_rgba(225,29,72,0.35)] hover:bg-rose-500'
                : 'bg-amber-400 text-zinc-950 shadow-[0_4px_18px_rgba(251,191,36,0.3)] hover:bg-amber-300'
            }`}
          >
            {loading ? 'กำลังดำเนินการ...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}


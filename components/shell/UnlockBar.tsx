'use client'

import { Lock, Unlock, Loader2 } from 'lucide-react'

interface UnlockBarProps {
  selectedCount: number
  newCount: number
  loading: boolean
  onUnlock: () => void
  accent?: string
}

export default function UnlockBar({ selectedCount, newCount, loading, onUnlock, accent = '#6366f1' }: UnlockBarProps) {
  if (selectedCount === 0) return null

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl rounded-2xl px-5 py-3 animate-fade-in">
      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
        <Lock size={14} />
        <span><strong>{selectedCount}</strong> selected · <strong>{newCount}</strong> new · <strong>{newCount}</strong> credit{newCount !== 1 ? 's' : ''}</span>
      </div>
      <button
        onClick={onUnlock}
        disabled={loading || newCount === 0}
        style={{ background: accent }}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold disabled:opacity-50 transition-opacity"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : <Unlock size={14} />}
        {loading ? 'Unlocking…' : 'Unlock Selected'}
      </button>
    </div>
  )
}

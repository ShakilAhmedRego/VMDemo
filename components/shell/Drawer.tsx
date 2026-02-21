'use client'

import { X } from 'lucide-react'
import { useState } from 'react'

interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  tabs: string[]
  children: (tab: string) => React.ReactNode
  accent?: string
  isLocked?: boolean
  onUnlock?: () => void
  credits?: number
}

export default function Drawer({
  open,
  onClose,
  title,
  subtitle,
  tabs,
  children,
  accent = '#6366f1',
  isLocked,
  onUnlock,
}: DrawerProps) {
  const [activeTab, setActiveTab] = useState(tabs[0])

  if (!open) return null

  return (
    <>
      <div
        className="fixed inset-0 bg-black/20 dark:bg-black/50 z-40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed right-0 top-0 h-full w-[480px] max-w-full bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 z-50 flex flex-col animate-slide-in shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white text-base leading-tight">{title}</h2>
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400"
          >
            <X size={16} />
          </button>
        </div>

        {/* Lock Banner */}
        {isLocked && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-400">🔒 Locked Record</p>
              <p className="text-xs text-amber-600 dark:text-amber-500 mt-0.5">Unlock to view full details — 1 credit</p>
            </div>
            <button
              onClick={onUnlock}
              style={{ background: accent }}
              className="px-3 py-1.5 rounded-lg text-white text-xs font-semibold"
            >
              Unlock
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 px-5 pt-4 pb-2">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === tab
                  ? 'text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              style={activeTab === tab ? { background: accent } : {}}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {children(activeTab)}
        </div>
      </div>
    </>
  )
}

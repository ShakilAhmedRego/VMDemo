'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { VERTICALS } from '@/lib/verticals'
import { ChevronDown, Search } from 'lucide-react'

interface VerticalSwitcherProps {
  currentKey: string
}

export default function VerticalSwitcher({ currentKey }: VerticalSwitcherProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const router = useRouter()
  const ref = useRef<HTMLDivElement>(null)

  const current = VERTICALS.find(v => v.key === currentKey) ?? VERTICALS[0]

  const filtered = VERTICALS.filter(v =>
    v.label.toLowerCase().includes(search.toLowerCase()) ||
    v.description.toLowerCase().includes(search.toLowerCase())
  )

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function navigate(key: string) {
    setOpen(false)
    setSearch('')
    router.push(`/dashboard/${key}`)
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm font-medium text-slate-700 dark:text-slate-200"
      >
        <span className="text-base">{current.icon}</span>
        <span>{current.shortLabel}</span>
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="mega-menu animate-fade-in p-4" style={{ width: 760 }}>
          <div className="flex items-center gap-2 mb-4 px-1">
            <Search size={14} className="text-slate-400" />
            <input
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search verticals…"
              className="flex-1 text-sm outline-none bg-transparent text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
            />
          </div>
          <div className="h-px bg-slate-100 dark:bg-slate-800 mb-4" />
          <div className="grid grid-cols-4 gap-1.5">
            {filtered.map(v => (
              <button
                key={v.key}
                onClick={() => navigate(v.key)}
                className={`flex flex-col gap-1 p-3 rounded-xl text-left transition-all hover:bg-slate-50 dark:hover:bg-slate-800 ${
                  v.key === currentKey
                    ? 'bg-slate-100 dark:bg-slate-800 ring-1 ring-inset ring-slate-300 dark:ring-slate-600'
                    : ''
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">{v.icon}</span>
                  <span
                    className="text-xs font-semibold"
                    style={{ color: v.key === currentKey ? v.accent : undefined }}
                  >
                    {v.shortLabel}
                  </span>
                </div>
                <p className="text-xs text-slate-400 dark:text-slate-500 leading-snug line-clamp-2">
                  {v.description}
                </p>
              </button>
            ))}
          </div>
          {filtered.length === 0 && (
            <p className="text-center text-sm text-slate-400 py-6">No verticals found</p>
          )}
        </div>
      )}
    </div>
  )
}

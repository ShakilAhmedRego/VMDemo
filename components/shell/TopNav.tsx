'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Moon, Sun, Shield, Coins } from 'lucide-react'
import VerticalSwitcher from './VerticalSwitcher'
import { getCreditBalance } from '@/lib/credits'
import { getUserRole } from '@/lib/auth'

interface TopNavProps {
  verticalKey: string
  breadcrumb: string
}

export default function TopNav({ verticalKey, breadcrumb }: TopNavProps) {
  const [dark, setDark] = useState(false)
  const [credits, setCredits] = useState<number | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('vm-dark')
    if (saved === 'true') {
      setDark(true)
      document.documentElement.classList.add('dark')
    }
    getCreditBalance().then(setCredits)
    getUserRole().then(role => setIsAdmin(role === 'admin'))
  }, [])

  function toggleDark() {
    const next = !dark
    setDark(next)
    localStorage.setItem('vm-dark', String(next))
    document.documentElement.classList.toggle('dark', next)
  }

  return (
    <header className="h-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center px-5 gap-4 sticky top-0 z-40">
      {/* Logo */}
      <Link href="/dashboard" className="flex items-center gap-2 mr-2">
        <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
          <span className="text-white text-xs font-bold">VM</span>
        </div>
        <span className="text-sm font-semibold text-slate-900 dark:text-white hidden sm:block" style={{ fontFamily: 'Syne, sans-serif' }}>
          VerifiedMeasure
        </span>
      </Link>

      {/* Vertical Switcher */}
      <VerticalSwitcher currentKey={verticalKey} />

      {/* Breadcrumb */}
      <div className="hidden md:flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
        <span>/</span>
        <span>{breadcrumb}</span>
      </div>

      <div className="flex-1" />

      {/* Credit Balance */}
      {credits !== null && (
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 text-amber-700 dark:text-amber-400">
          <Coins size={13} />
          <span className="text-xs font-semibold">{credits.toLocaleString()} credits</span>
        </div>
      )}

      {/* Admin Link */}
      {isAdmin && (
        <Link
          href="/admin"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
        >
          <Shield size={13} />
          Admin
        </Link>
      )}

      {/* Dark Mode Toggle */}
      <button
        onClick={toggleDark}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        aria-label="Toggle dark mode"
      >
        {dark ? <Sun size={15} /> : <Moon size={15} />}
      </button>
    </header>
  )
}

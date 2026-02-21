import React from 'react'
import { clsx } from 'clsx'

// KPI Card
export function KPICard({
  label,
  value,
  sub,
  icon,
  accent = '#6366f1',
}: {
  label: string
  value: React.ReactNode
  sub?: string
  icon?: React.ReactNode
  accent?: string
}) {
  return (
    <div className="kpi-card bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</span>
        {icon && (
          <span className="text-lg opacity-70">{icon}</span>
        )}
      </div>
      <div className="text-2xl font-bold text-slate-900 dark:text-white" style={{ color: accent }}>{value}</div>
      {sub && <div className="text-xs text-slate-500 dark:text-slate-400">{sub}</div>}
    </div>
  )
}

// Badge
export function Badge({ label, color }: { label: string; color?: string }) {
  const colorMap: Record<string, string> = {
    green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    red: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    yellow: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    gray: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    cyan: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400',
  }
  const cls = colorMap[color ?? 'gray'] ?? colorMap.gray
  return (
    <span className={clsx('badge', cls)}>{label}</span>
  )
}

// Section header
export function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</h2>
      {action}
    </div>
  )
}

// Card wrapper
export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx('bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800', className)}>
      {children}
    </div>
  )
}

// Spinner
export function Spinner() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

// Empty state
export function Empty({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-slate-400 dark:text-slate-600">
      <div className="text-4xl mb-3">📭</div>
      <p className="text-sm">{message}</p>
    </div>
  )
}

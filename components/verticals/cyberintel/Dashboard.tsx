'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square, AlertOctagon } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const ACCENT = '#22d3ee'

export default function CyberintelDashboard() {
  const v = useVerticalData('cyberintel')
  if (v.loading) return <Spinner />

  const avgPosture = v.rows.length ? Math.round(v.rows.reduce((s, r) => s + (Number(r.security_posture_score) || 0), 0) / v.rows.length) : 0
  const totalBreaches = v.rows.reduce((s, r) => s + (Number(r.breach_count_12m) || 0), 0)
  const avgAttackSurface = v.rows.length ? Math.round(v.rows.reduce((s, r) => s + (Number(r.attack_surface_score) || 0), 0) / v.rows.length) : 0

  const threats = v.rows.filter(r => Number(r.breach_count_12m) > 0).slice(0, 5)

  const chartData = v.rows.slice(0, 10).map(r => ({
    name: String(r.organization_name || '').substring(0, 12),
    posture: Number(r.security_posture_score) || 0,
    attack: Number(r.attack_surface_score) || 0,
  }))

  return (
    <div className="flex flex-col gap-6">
      {/* Cyber gets a dark-styled inner content area */}
      <div className="rounded-2xl bg-slate-950 border border-cyan-900/30 p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-cyan-900/20">
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">Avg Security Posture</p>
            <p className="text-3xl font-bold text-cyan-300">{avgPosture}</p>
            <p className="text-xs text-slate-500 mt-1">score /100</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-cyan-900/20">
            <p className="text-xs font-semibold uppercase tracking-wider text-red-400 mb-2">Total Breaches (12m)</p>
            <p className="text-3xl font-bold text-red-400">{totalBreaches}</p>
            <p className="text-xs text-slate-500 mt-1">confirmed incidents</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900 border border-cyan-900/20">
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-400 mb-2">Avg Attack Surface</p>
            <p className="text-3xl font-bold text-orange-300">{avgAttackSurface}</p>
            <p className="text-xs text-slate-500 mt-1">exposure score</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-slate-900 rounded-xl border border-cyan-900/20 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-3">⚠️ Threat Alerts</h3>
            {threats.length === 0 ? <p className="text-xs text-slate-500">No recent breaches</p> : (
              <div className="space-y-2">
                {threats.map((row, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-red-900/20 border border-red-900/30">
                    <AlertOctagon size={12} className="text-red-400 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-200 truncate">{String(row.organization_name || '—')}</p>
                      <p className="text-xs text-red-400">{String(row.breach_count_12m || 0)} breaches</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="col-span-2 bg-slate-900 rounded-xl border border-cyan-900/20 overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">Organizations</h3>
              <span className="text-xs text-slate-500">{v.rows.length} results</span>
            </div>
            {v.rows.length === 0 ? <Empty message="No organizations found" /> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="px-4 py-2 w-8"></th>
                      <th className="px-4 py-2 text-left text-xs text-cyan-500/60 font-medium">Org</th>
                      <th className="px-4 py-2 text-left text-xs text-cyan-500/60 font-medium">Posture</th>
                      <th className="px-4 py-2 text-left text-xs text-cyan-500/60 font-medium">Attack Surface</th>
                      <th className="px-4 py-2 text-left text-xs text-cyan-500/60 font-medium">Breaches 12m</th>
                      <th className="px-4 py-2 text-left text-xs text-cyan-500/60 font-medium">Access</th>
                    </tr>
                  </thead>
                  <tbody>
                    {v.rows.map(row => {
                      const id = String(row.id)
                      const unlocked = v.isUnlocked(id)
                      return (
                        <tr key={id} className="border-b border-slate-800/50 hover:bg-slate-800/30 cursor-pointer" onClick={() => v.setDrawerRow(row)}>
                          <td className="px-4 py-2" onClick={e => { e.stopPropagation(); v.toggleSelected(id) }}>
                            {v.selected.has(id) ? <CheckSquare size={15} className="text-cyan-400" /> : <Square size={15} className="text-slate-700" />}
                          </td>
                          <td className="px-4 py-2 font-medium text-slate-200 max-w-[140px] truncate">{String(row.organization_name || '—')}</td>
                          <td className="px-4 py-2">
                            <span className={`font-bold text-sm ${Number(row.security_posture_score) >= 70 ? 'text-emerald-400' : Number(row.security_posture_score) >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
                              {String(row.security_posture_score || '—')}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-orange-400 font-medium">{String(row.attack_surface_score || '—')}</td>
                          <td className="px-4 py-2">
                            {Number(row.breach_count_12m) > 0
                              ? <span className="text-red-400 font-bold">{String(row.breach_count_12m)}</span>
                              : <span className="text-slate-600">0</span>}
                          </td>
                          <td className="px-4 py-2">
                            {unlocked
                              ? <span className="text-xs font-medium text-cyan-400">Unlocked</span>
                              : <Lock size={12} className="text-slate-700" />}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <UnlockBar selectedCount={v.selected.size} newCount={v.newSelections.length} loading={v.unlocking} onUnlock={v.handleUnlock} accent={ACCENT} />

      {v.drawerRow && (
        <Drawer open={!!v.drawerRow} onClose={() => v.setDrawerRow(null)}
          title={String(v.drawerRow.organization_name || 'Org')} subtitle="Cybersecurity Profile"
          tabs={['Overview', 'Attack Surface', 'CVEs', 'Breach History']} accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['industry', 'employee_count', 'country', 'tech_stack'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Attack Surface' && (
                <div className="space-y-2">
                  {['attack_surface_score', 'open_ports', 'exposed_services'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow![k] || '—') : <span className="locked-blur">142</span>}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'CVEs' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow!.cve_list || 'No CVE data') : <span className="locked-blur">CVE-2024-1234, CVE-2024-5678</span>}</div>}
              {tab === 'Breach History' && (
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <p className="text-xs text-slate-400 mb-1">Breaches (12m)</p>
                    <p className="text-2xl font-bold text-red-500">{String(v.drawerRow!.breach_count_12m || 0)}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

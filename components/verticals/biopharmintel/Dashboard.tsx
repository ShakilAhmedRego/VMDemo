'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const ACCENT = '#84cc16'
const PHASE_COLORS = ['#84cc16', '#22c55e', '#06b6d4', '#6366f1', '#ec4899', '#f59e0b']

export default function BiopharmintelDashboard() {
  const v = useVerticalData('biopharmintel')
  if (v.loading) return <Spinner />

  const active = v.rows.filter(r => r.development_status === 'active').length
  const phase3 = v.rows.filter(r => r.phase === 'Phase 3' || r.phase === 'phase_3' || r.phase === '3').length
  const sponsors = new Set(v.rows.map(r => String(r.sponsor_company || ''))).size

  const phaseMap: Record<string, number> = {}
  v.rows.forEach(r => {
    const p = String(r.phase || 'unknown')
    phaseMap[p] = (phaseMap[p] || 0) + 1
  })
  const phaseData = Object.entries(phaseMap).map(([name, value]) => ({ name, value }))

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Active Programs" value={active} sub="in development" icon="💊" accent={ACCENT} />
        <KPICard label="Phase 3" value={phase3} sub="programs" icon="🔬" accent={ACCENT} />
        <KPICard label="Unique Sponsors" value={sponsors} sub="companies" icon="🏭" accent={ACCENT} />
        <KPICard label="Total Programs" value={v.rows.length} sub="in dataset" icon="📋" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Phase Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={phaseData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name }) => name?.substring(0, 8)}>
                {phaseData.map((_, i) => <Cell key={i} fill={PHASE_COLORS[i % PHASE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Drug Programs</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No programs found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Program</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Phase</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Status</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Sponsor</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Access</th>
                  </tr>
                </thead>
                <tbody>
                  {v.rows.map(row => {
                    const id = String(row.id)
                    const unlocked = v.isUnlocked(id)
                    return (
                      <tr key={id} className="table-row-hover border-b border-slate-50 dark:border-slate-800/50" onClick={() => v.setDrawerRow(row)}>
                        <td className="px-4 py-2" onClick={e => { e.stopPropagation(); v.toggleSelected(id) }}>
                          {v.selected.has(id) ? <CheckSquare size={15} style={{ color: ACCENT }} /> : <Square size={15} className="text-slate-300" />}
                        </td>
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[180px] truncate">{String(row.program_name || '—')}</td>
                        <td className="px-4 py-2"><Badge label={String(row.phase || '—')} color="green" /></td>
                        <td className="px-4 py-2"><Badge label={String(row.development_status || '—')} color={row.development_status === 'active' ? 'green' : 'gray'} /></td>
                        <td className="px-4 py-2 text-slate-500 max-w-[120px] truncate">
                          {unlocked ? String(row.sponsor_company || '—') : <span className="locked-blur">Pharma Co</span>}
                        </td>
                        <td className="px-4 py-2">{unlocked ? <Badge label="Unlocked" color="green" /> : <Lock size={12} className="text-slate-300" />}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <UnlockBar selectedCount={v.selected.size} newCount={v.newSelections.length} loading={v.unlocking} onUnlock={v.handleUnlock} accent={ACCENT} />

      {v.drawerRow && (
        <Drawer open={!!v.drawerRow} onClose={() => v.setDrawerRow(null)}
          title={String(v.drawerRow.program_name || 'Program')} subtitle={String(v.drawerRow.phase || '')}
          tabs={['Overview', 'Science', 'Indications', 'Deals']} accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['phase', 'development_status', 'mechanism_of_action', 'modality'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Science' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{String(v.drawerRow!.mechanism_of_action || v.drawerRow!.science_summary || 'No science data')}</div>}
              {tab === 'Indications' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{String(v.drawerRow!.indication || v.drawerRow!.disease_area || 'No indication data')}</div>}
              {tab === 'Deals' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow!.deal_history || 'No deal data') : <span className="locked-blur">Partnership with BigPharma $2B</span>}</div>}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

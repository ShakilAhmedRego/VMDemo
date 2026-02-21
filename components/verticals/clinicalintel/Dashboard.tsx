'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const ACCENT = '#06b6d4'
const PHASE_COLORS = ['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#10b981']

export default function ClinicalintelDashboard() {
  const v = useVerticalData('clinicalintel')
  if (v.loading) return <Spinner />

  const recruiting = v.rows.filter(r => r.recruitment_status === 'recruiting').length
  const avgComplexity = v.rows.length
    ? Math.round(v.rows.reduce((s, r) => s + (Number(r.complexity_score) || 0), 0) / v.rows.length)
    : 0

  const phaseMap: Record<string, number> = {}
  v.rows.forEach(r => {
    const ph = String(r.phase || 'unknown')
    phaseMap[ph] = (phaseMap[ph] || 0) + 1
  })
  const phaseData = Object.entries(phaseMap).map(([name, value]) => ({ name, value }))

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Recruiting" value={recruiting} sub="active trials" icon="🔬" accent={ACCENT} />
        <KPICard label="Total Trials" value={v.rows.length} sub="in dataset" icon="🧬" accent={ACCENT} />
        <KPICard label="Avg Complexity" value={avgComplexity} sub="score /100" icon="📈" accent={ACCENT} />
        <KPICard label="Unlocked" value={v.unlockedIds.size} sub="trials" icon="🔓" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Phase Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={phaseData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name }) => name}>
                {phaseData.map((_, i) => <Cell key={i} fill={PHASE_COLORS[i % PHASE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Clinical Trials</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No trials found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Trial</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Phase</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Status</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Complexity</th>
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
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[200px] truncate">{String(row.trial_title || '—')}</td>
                        <td className="px-4 py-2"><Badge label={String(row.phase || '—')} color="blue" /></td>
                        <td className="px-4 py-2"><Badge label={String(row.recruitment_status || '—')} color={row.recruitment_status === 'recruiting' ? 'green' : 'gray'} /></td>
                        <td className="px-4 py-2 text-slate-500 text-xs">{String(row.complexity_score || '—')}</td>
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
          title={String(v.drawerRow.trial_title || 'Trial')}
          subtitle={String(v.drawerRow.phase || '')}
          tabs={['Overview', 'Eligibility', 'Locations', 'Sponsor']}
          accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['phase', 'recruitment_status', 'condition', 'intervention_type'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Eligibility' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{String(v.drawerRow!.eligibility_criteria || 'No eligibility data')}</div>}
              {tab === 'Locations' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{String(v.drawerRow!.locations || 'No location data')}</div>}
              {tab === 'Sponsor' && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-400 mb-1">Sponsor</p>
                  <p className="text-sm font-medium">{String(v.drawerRow!.sponsor_company || '—')}</p>
                </div>
              )}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

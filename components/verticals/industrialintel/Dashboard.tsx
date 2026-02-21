'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const ACCENT = '#78716c'

export default function IndustrialintelDashboard() {
  const v = useVerticalData('industrialintel')
  if (v.loading) return <Spinner />

  const expanding = v.rows.filter(r => r.is_expanding === true).length
  const avgRisk = v.rows.length ? Math.round(v.rows.reduce((s, r) => s + (Number(r.risk_score) || 0), 0) / v.rows.length) : 0
  const complianceEvents = v.rows.reduce((s, r) => s + (Number(r.compliance_events) || 0), 0)

  const typeMap: Record<string, number> = {}
  v.rows.forEach(r => {
    const t = String(r.facility_type || 'unknown')
    typeMap[t] = (typeMap[t] || 0) + 1
  })
  const typeData = Object.entries(typeMap).map(([type, count]) => ({ type, count }))
  const STONE_PALETTE = ['#78716c', '#a8a29e', '#57534e', '#d6d3d1', '#44403c']

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Expanding" value={expanding} sub="facilities" icon="📈" accent="#10b981" />
        <KPICard label="Avg Risk Score" value={avgRisk} sub="/100" icon="⚠️" accent={ACCENT} />
        <KPICard label="Compliance Events" value={complianceEvents} sub="total recorded" icon="📋" accent={ACCENT} />
        <KPICard label="Facilities" value={v.rows.length} sub="in dataset" icon="🏭" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Facility Types</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={typeData} layout="vertical" margin={{ left: 20, right: 10 }}>
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="type" type="category" tick={{ fontSize: 9 }} width={70} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {typeData.map((_, i) => <Cell key={i} fill={STONE_PALETTE[i % STONE_PALETTE.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Facilities</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No facilities found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Facility</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Type</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Risk Score</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Expanding</th>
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
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[160px] truncate">{String(row.facility_name || '—')}</td>
                        <td className="px-4 py-2"><Badge label={String(row.facility_type || '—')} color="gray" /></td>
                        <td className="px-4 py-2">
                          <span className={`font-semibold text-xs ${Number(row.risk_score) >= 70 ? 'text-red-500' : Number(row.risk_score) >= 40 ? 'text-amber-500' : 'text-emerald-500'}`}>{String(row.risk_score || '—')}</span>
                        </td>
                        <td className="px-4 py-2">
                          {row.is_expanding ? <Badge label="Expanding" color="green" /> : <span className="text-xs text-slate-300">—</span>}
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
          title={String(v.drawerRow.facility_name || 'Facility')} subtitle={String(v.drawerRow.facility_type || '')}
          tabs={['Overview', 'Capacity', 'Compliance', 'Certifications']} accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['facility_type', 'country', 'state', 'is_expanding'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] ?? '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Capacity' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow!.production_capacity || 'No capacity data') : <span className="locked-blur">50,000 units/day</span>}</div>}
              {tab === 'Compliance' && (
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <p className="text-xs text-slate-400 mb-1">Compliance Events</p>
                    <p className="text-2xl font-bold text-amber-600">{String(v.drawerRow!.compliance_events || 0)}</p>
                  </div>
                </div>
              )}
              {tab === 'Certifications' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{String(v.drawerRow!.certifications || 'No certification data')}</div>}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

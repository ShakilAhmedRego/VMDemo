'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square } from 'lucide-react'

const ACCENT = '#8b5cf6'

export default function LegalintelDashboard() {
  const v = useVerticalData('legalintel')
  if (v.loading) return <Spinner />

  const active = v.rows.filter(r => r.status === 'active' || r.case_status === 'active').length
  const totalDamages = v.rows.reduce((s, r) => s + (Number(r.damages_claimed) || 0), 0)
  const jurisdictions = new Set(v.rows.map(r => String(r.jurisdiction || ''))).size

  const timeline = v.rows
    .filter(r => r.filed_date || r.case_date)
    .sort((a, b) => new Date(String(b.filed_date || b.case_date)).getTime() - new Date(String(a.filed_date || a.case_date)).getTime())
    .slice(0, 5)

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Active Cases" value={active} sub="ongoing litigation" icon="⚖️" accent={ACCENT} />
        <KPICard label="Total Damages" value={`$${(totalDamages / 1e6).toFixed(0)}M`} sub="claimed" icon="💰" accent={ACCENT} />
        <KPICard label="Jurisdictions" value={jurisdictions} sub="distinct" icon="🗺️" accent={ACCENT} />
        <KPICard label="Total Cases" value={v.rows.length} sub="in dataset" icon="📋" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Recent Filings</h3>
          {timeline.length === 0 ? <Empty message="No timeline data" /> : (
            <div className="space-y-3">
              {timeline.map((row, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: ACCENT }} />
                  <div>
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-snug line-clamp-2">{String(row.case_title || '—')}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{String(row.filed_date || row.case_date || '—')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Legal Cases</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No cases found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Case</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Jurisdiction</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Damages</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Status</th>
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
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[200px] truncate">{String(row.case_title || '—')}</td>
                        <td className="px-4 py-2 text-slate-500">{String(row.jurisdiction || '—')}</td>
                        <td className="px-4 py-2 font-medium text-purple-600">
                          {unlocked ? `$${((Number(row.damages_claimed) || 0) / 1e6).toFixed(1)}M` : <span className="locked-blur">$8.2M</span>}
                        </td>
                        <td className="px-4 py-2">
                          <Badge label={String(row.status || row.case_status || '—')} color={row.status === 'active' || row.case_status === 'active' ? 'purple' : 'gray'} />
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
          title={String(v.drawerRow.case_title || 'Case')} subtitle={String(v.drawerRow.jurisdiction || '')}
          tabs={['Overview', 'Parties', 'Counsel', 'Timeline']} accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['jurisdiction', 'case_type', 'status', 'filed_date'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Parties' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{String(v.drawerRow!.parties || 'No parties data')}</div>}
              {tab === 'Counsel' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow!.counsel || 'No counsel data') : <span className="locked-blur">Smith & Partners LLP</span>}</div>}
              {tab === 'Timeline' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{String(v.drawerRow!.timeline || v.drawerRow!.filed_date || 'No timeline data')}</div>}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

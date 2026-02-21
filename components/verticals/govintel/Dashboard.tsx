'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square, Clock } from 'lucide-react'

const ACCENT = '#3b82f6'

function daysUntil(dateStr: unknown): number {
  if (!dateStr) return Infinity
  const d = new Date(String(dateStr))
  return Math.ceil((d.getTime() - Date.now()) / 86400000)
}

export default function GovintelDashboard() {
  const v = useVerticalData('govintel')
  if (v.loading) return <Spinner />

  const openOps = v.rows.filter(r => r.status === 'open' || r.opportunity_status === 'open').length
  const totalAward = v.rows.reduce((s, r) => s + (Number(r.award_amount) || 0), 0)
  const urgentDeadlines = v.rows.filter(r => {
    const days = daysUntil(r.deadline || r.response_deadline)
    return days >= 0 && days <= 30
  }).length

  const urgentList = v.rows
    .map(r => ({ ...r, days: daysUntil(r.deadline || r.response_deadline) }))
    .filter(r => r.days >= 0 && r.days <= 60)
    .sort((a, b) => a.days - b.days)
    .slice(0, 5)

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Open Opportunities" value={openOps} sub="accepting bids" icon="🏛️" accent={ACCENT} />
        <KPICard label="Total Award Value" value={`$${(totalAward / 1e6).toFixed(0)}M`} sub="estimated" icon="💰" accent={ACCENT} />
        <KPICard label="Deadlines ≤30d" value={urgentDeadlines} sub="urgent" icon="⏰" accent="#ef4444" />
        <KPICard label="Total Opportunities" value={v.rows.length} sub="tracked" icon="📋" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Deadline Urgency</h3>
          {urgentList.length === 0 ? <Empty message="No upcoming deadlines" /> : (
            <div className="space-y-2">
              {urgentList.map((row, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold ${row.days <= 7 ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : row.days <= 14 ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
                    {row.days}d
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{String(row.opportunity_title || '—')}</p>
                    <p className="text-xs text-slate-400">{String(row.agency || '—')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Gov Opportunities</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No opportunities found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Opportunity</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Agency</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Award Value</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Deadline</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Access</th>
                  </tr>
                </thead>
                <tbody>
                  {v.rows.map(row => {
                    const id = String(row.id)
                    const unlocked = v.isUnlocked(id)
                    const days = daysUntil(row.deadline || row.response_deadline)
                    return (
                      <tr key={id} className="table-row-hover border-b border-slate-50 dark:border-slate-800/50" onClick={() => v.setDrawerRow(row)}>
                        <td className="px-4 py-2" onClick={e => { e.stopPropagation(); v.toggleSelected(id) }}>
                          {v.selected.has(id) ? <CheckSquare size={15} style={{ color: ACCENT }} /> : <Square size={15} className="text-slate-300" />}
                        </td>
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[180px] truncate">{String(row.opportunity_title || '—')}</td>
                        <td className="px-4 py-2 text-slate-500 max-w-[100px] truncate">{String(row.agency || '—')}</td>
                        <td className="px-4 py-2 font-semibold text-blue-600">
                          {unlocked ? `$${((Number(row.award_amount) || 0) / 1e6).toFixed(1)}M` : <span className="locked-blur">$2.4M</span>}
                        </td>
                        <td className="px-4 py-2">
                          {days !== Infinity && (
                            <div className={`flex items-center gap-1 text-xs ${days <= 7 ? 'text-red-500' : days <= 30 ? 'text-amber-500' : 'text-slate-400'}`}>
                              <Clock size={10} />
                              {days}d
                            </div>
                          )}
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
          title={String(v.drawerRow.opportunity_title || 'Opportunity')} subtitle={String(v.drawerRow.agency || '')}
          tabs={['Overview', 'Procurement', 'Timeline', 'Awards']} accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['agency', 'set_aside_type', 'naics_code', 'contract_type'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Procurement' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow!.description || v.drawerRow!.requirements || 'No procurement details') : <span className="locked-blur">Full procurement details...</span>}</div>}
              {tab === 'Timeline' && (
                <div className="space-y-2">
                  {['posted_date', 'deadline', 'expected_award_date'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Awards' && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-400 mb-1">Award Amount</p>
                  <p className="text-2xl font-bold text-blue-600">{v.isUnlocked(String(v.drawerRow!.id)) ? `$${((Number(v.drawerRow!.award_amount) || 0) / 1e6).toFixed(2)}M` : <span className="locked-blur">$2.4M</span>}</p>
                </div>
              )}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

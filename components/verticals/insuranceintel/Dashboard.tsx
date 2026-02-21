'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const ACCENT = '#0891b2'

export default function InsuranceintelDashboard() {
  const v = useVerticalData('insuranceintel')
  if (v.loading) return <Spinner />

  const avgCompliance = v.rows.length ? Math.round(v.rows.reduce((s, r) => s + (Number(r.compliance_score) || 0), 0) / v.rows.length) : 0
  const carriers = v.rows.filter(r => r.account_type === 'carrier').length
  const brokers = v.rows.filter(r => r.account_type === 'broker').length

  const typeMap: Record<string, number> = {}
  v.rows.forEach(r => {
    const t = String(r.account_type || 'other')
    typeMap[t] = (typeMap[t] || 0) + 1
  })
  const pieData = Object.entries(typeMap).map(([name, value]) => ({ name, value }))
  const PIE_COLORS = ['#0891b2', '#06b6d4', '#22d3ee', '#67e8f9', '#a5f3fc']

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Avg Compliance" value={avgCompliance} sub="/100" icon="📊" accent={ACCENT} />
        <KPICard label="Carriers" value={carriers} sub="accounts" icon="🏢" accent={ACCENT} />
        <KPICard label="Brokers" value={brokers} sub="accounts" icon="🤝" accent={ACCENT} />
        <KPICard label="Total Accounts" value={v.rows.length} sub="tracked" icon="🛟" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Account Types</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name }) => name}>
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Insurance Accounts</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No accounts found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Account</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Type</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Compliance</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">HQ State</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Access</th>
                  </tr>
                </thead>
                <tbody>
                  {v.rows.map(row => {
                    const id = String(row.id)
                    const unlocked = v.isUnlocked(id)
                    const compliance = Number(row.compliance_score) || 0
                    return (
                      <tr key={id} className="table-row-hover border-b border-slate-50 dark:border-slate-800/50" onClick={() => v.setDrawerRow(row)}>
                        <td className="px-4 py-2" onClick={e => { e.stopPropagation(); v.toggleSelected(id) }}>
                          {v.selected.has(id) ? <CheckSquare size={15} style={{ color: ACCENT }} /> : <Square size={15} className="text-slate-300" />}
                        </td>
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[160px] truncate">{String(row.account_name || '—')}</td>
                        <td className="px-4 py-2">
                          <Badge label={String(row.account_type || '—')} color={row.account_type === 'carrier' ? 'cyan' : row.account_type === 'broker' ? 'blue' : 'gray'} />
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 w-16">
                              <div className="h-1.5 rounded-full" style={{ width: `${compliance}%`, background: ACCENT }} />
                            </div>
                            <span className={`text-xs font-semibold ${compliance >= 80 ? 'text-cyan-600' : compliance >= 60 ? 'text-amber-500' : 'text-red-500'}`}>{compliance}</span>
                          </div>
                        </td>
                        <td className="px-4 py-2 text-slate-500">
                          {unlocked ? String(row.hq_state || row.state || '—') : <span className="locked-blur">NY</span>}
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
          title={String(v.drawerRow.account_name || 'Account')} subtitle={String(v.drawerRow.account_type || '')}
          tabs={['Overview', 'Lines', 'Licensing', 'Risk & Ratios']} accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['account_type', 'hq_state', 'founded_year', 'employee_count'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Lines' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow!.lines_of_business || 'No lines data') : <span className="locked-blur">Property, Casualty, Life</span>}</div>}
              {tab === 'Licensing' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow!.licenses || 'No licensing data') : <span className="locked-blur">Licensed in 48 states</span>}</div>}
              {tab === 'Risk & Ratios' && (
                <div className="grid grid-cols-2 gap-3">
                  {['compliance_score', 'loss_ratio', 'combined_ratio', 'risk_rating'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-bold text-cyan-600">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

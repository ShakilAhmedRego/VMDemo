'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const ACCENT = '#10b981'

export default function SalesintelDashboard() {
  const v = useVerticalData('salesintel')
  if (v.loading) return <Spinner />

  const totalLeads = v.rows.length
  const highPriority = v.rows.filter(r => r.priority === 'high').length
  const verified = v.rows.filter(r => r.email_verified === true || r.email_status === 'verified').length
  const avgIntel = v.rows.length
    ? Math.round(v.rows.reduce((s, r) => s + (Number(r.intelligence_score) || 0), 0) / v.rows.length)
    : 0

  const statusMap: Record<string, number> = {}
  v.rows.forEach(r => {
    const st = String(r.workflow_status || 'new')
    statusMap[st] = (statusMap[st] || 0) + 1
  })
  const funnelData = Object.entries(statusMap).map(([status, count]) => ({ status, count }))

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Total Leads" value={totalLeads} sub="in dataset" icon="🎯" accent={ACCENT} />
        <KPICard label="High Priority" value={highPriority} sub="flagged leads" icon="🔥" accent={ACCENT} />
        <KPICard label="Verified Emails" value={verified} sub="confirmed contacts" icon="✅" accent={ACCENT} />
        <KPICard label="Avg Intelligence" value={avgIntel} sub="score /100" icon="🧠" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5 col-span-1">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Funnel Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={funnelData} layout="vertical" margin={{ left: 10, right: 10 }}>
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="status" type="category" tick={{ fontSize: 10 }} width={60} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="count" fill={ACCENT} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">B2B Leads</h3>
            <span className="text-xs text-slate-400">{totalLeads} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No leads found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Company</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Contact</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Email</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Employees</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Status</th>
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
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[140px] truncate">{String(row.company || '—')}</td>
                        <td className="px-4 py-2 text-slate-600 dark:text-slate-400 max-w-[120px] truncate">{String(row.full_name || row.first_name || '—')}</td>
                        <td className="px-4 py-2">
                          {unlocked
                            ? <span className="text-emerald-600 text-xs">{String(row.email || '—')}</span>
                            : <span className="locked-blur text-xs text-slate-300">j***@company.com</span>}
                        </td>
                        <td className="px-4 py-2 text-slate-500">{String(row.employee_count || '—')}</td>
                        <td className="px-4 py-2">
                          {unlocked ? <Badge label="Unlocked" color="green" /> : <Lock size={12} className="text-slate-300" />}
                        </td>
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
        <Drawer
          open={!!v.drawerRow}
          onClose={() => v.setDrawerRow(null)}
          title={String(v.drawerRow.company || 'Lead')}
          subtitle={String(v.drawerRow.title || '')}
          tabs={['Overview', 'Contact', 'Signals', 'Verification']}
          accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['industry', 'company_size', 'country', 'workflow_status'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Contact' && (
                <div className="space-y-2">
                  {v.isUnlocked(String(v.drawerRow!.id)) ? (
                    ['email', 'phone', 'linkedin_url'].map(k => (
                      <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                        <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                        <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-sm text-slate-400">Unlock to view contact details</div>
                  )}
                </div>
              )}
              {tab === 'Signals' && <div className="p-3 text-sm text-slate-500 bg-slate-50 dark:bg-slate-800/50 rounded-xl">{String(v.drawerRow!.signals || 'No signals available')}</div>}
              {tab === 'Verification' && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-400 mb-1">Email Status</p>
                  <Badge label={String(v.drawerRow!.email_status || 'unknown')} color={v.drawerRow!.email_status === 'verified' ? 'green' : 'gray'} />
                </div>
              )}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

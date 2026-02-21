'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const ACCENT = '#ef4444'

export default function PrivatecreditintelDashboard() {
  const v = useVerticalData('privatecreditintel')
  if (v.loading) return <Spinner />

  const avgCreditRisk = v.rows.length ? Math.round(v.rows.reduce((s, r) => s + (Number(r.credit_risk_score) || 0), 0) / v.rows.length) : 0
  const delinquent = v.rows.filter(r => r.delinquency_flag === true).length
  const totalRev = v.rows.reduce((s, r) => s + (Number(r.revenue_estimate) || 0), 0)

  const riskBuckets = [
    { label: 'Low (0-30)', count: v.rows.filter(r => Number(r.credit_risk_score) < 30).length },
    { label: 'Med (30-60)', count: v.rows.filter(r => Number(r.credit_risk_score) >= 30 && Number(r.credit_risk_score) < 60).length },
    { label: 'High (60-80)', count: v.rows.filter(r => Number(r.credit_risk_score) >= 60 && Number(r.credit_risk_score) < 80).length },
    { label: 'Critical (80+)', count: v.rows.filter(r => Number(r.credit_risk_score) >= 80).length },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Avg Credit Risk" value={avgCreditRisk} sub="/100" icon="📊" accent={ACCENT} />
        <KPICard label="Delinquency Flags" value={delinquent} sub="flagged accounts" icon="⚠️" accent={ACCENT} />
        <KPICard label="Total Revenue" value={`$${(totalRev / 1e6).toFixed(0)}M`} sub="estimated" icon="💰" accent="#10b981" />
        <KPICard label="Companies" value={v.rows.length} sub="tracked" icon="🏢" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Credit Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={riskBuckets}>
              <XAxis dataKey="label" tick={{ fontSize: 9 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="count" fill={ACCENT} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Private Companies</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No companies found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Company</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Revenue</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Credit Risk</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Delinquent</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Access</th>
                  </tr>
                </thead>
                <tbody>
                  {v.rows.map(row => {
                    const id = String(row.id)
                    const unlocked = v.isUnlocked(id)
                    const risk = Number(row.credit_risk_score) || 0
                    return (
                      <tr key={id} className="table-row-hover border-b border-slate-50 dark:border-slate-800/50" onClick={() => v.setDrawerRow(row)}>
                        <td className="px-4 py-2" onClick={e => { e.stopPropagation(); v.toggleSelected(id) }}>
                          {v.selected.has(id) ? <CheckSquare size={15} style={{ color: ACCENT }} /> : <Square size={15} className="text-slate-300" />}
                        </td>
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[160px] truncate">{String(row.company_name || '—')}</td>
                        <td className="px-4 py-2 font-semibold text-emerald-600">
                          {unlocked ? `$${((Number(row.revenue_estimate) || 0) / 1e6).toFixed(1)}M` : <span className="locked-blur">$12M</span>}
                        </td>
                        <td className="px-4 py-2">
                          <span className={`font-semibold text-xs ${risk >= 80 ? 'text-red-600' : risk >= 60 ? 'text-orange-500' : risk >= 30 ? 'text-amber-500' : 'text-emerald-600'}`}>{risk}</span>
                        </td>
                        <td className="px-4 py-2">
                          {row.delinquency_flag ? <Badge label="Yes" color="red" /> : <Badge label="No" color="green" />}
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
          title={String(v.drawerRow.company_name || 'Company')} subtitle="Private Company"
          tabs={['Overview', 'Risk & Credit', 'UCC & Liens', 'Financials']} accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['industry', 'state', 'founded_year', 'employee_count'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Risk & Credit' && (
                <div className="grid grid-cols-2 gap-3">
                  {['credit_risk_score', 'delinquency_flag', 'payment_history', 'credit_utilization'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-bold text-red-500">{String(v.drawerRow![k] ?? '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'UCC & Liens' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow!.ucc_filings || 'No UCC data') : <span className="locked-blur">UCC-1 filed 2023-01-15</span>}</div>}
              {tab === 'Financials' && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-400 mb-1">Revenue Estimate</p>
                  <p className="text-2xl font-bold text-emerald-600">{v.isUnlocked(String(v.drawerRow!.id)) ? `$${((Number(v.drawerRow!.revenue_estimate) || 0) / 1e6).toFixed(2)}M` : <span className="locked-blur">$12M</span>}</p>
                </div>
              )}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

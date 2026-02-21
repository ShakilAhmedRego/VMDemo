'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square, AlertTriangle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const ACCENT = '#14b8a6'

export default function RealestateintelDashboard() {
  const v = useVerticalData('realestateintel')
  if (v.loading) return <Spinner />

  const totalVal = v.rows.reduce((s, r) => s + (Number(r.valuation_estimate) || 0), 0)
  const avgRisk = v.rows.length ? Math.round(v.rows.reduce((s, r) => s + (Number(r.risk_score) || 0), 0) / v.rows.length) : 0
  const debtFlags = v.rows.filter(r => r.debt_maturity_flag === true).length

  const valBands = [
    { label: '<1M', min: 0, max: 1e6 },
    { label: '1-5M', min: 1e6, max: 5e6 },
    { label: '5-20M', min: 5e6, max: 20e6 },
    { label: '20M+', min: 20e6, max: Infinity },
  ]
  const bandData = valBands.map(b => ({
    label: b.label,
    count: v.rows.filter(r => Number(r.valuation_estimate) >= b.min && Number(r.valuation_estimate) < b.max).length,
  }))

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Total Valuation" value={`$${(totalVal / 1e6).toFixed(0)}M`} sub="portfolio" icon="🏢" accent={ACCENT} />
        <KPICard label="Avg Risk Score" value={avgRisk} sub="/100" icon="📊" accent={ACCENT} />
        <KPICard label="Debt Maturity Flags" value={debtFlags} sub="flagged properties" icon="⚠️" accent="#ef4444" />
        <KPICard label="Properties" value={v.rows.length} sub="tracked" icon="🗺️" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Valuation Bands</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={bandData}>
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="count" fill={ACCENT} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Properties</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No properties found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Property</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">City/State</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Valuation</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Debt Flag</th>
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
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[160px] truncate">{String(row.property_name || '—')}</td>
                        <td className="px-4 py-2 text-slate-500">{String(row.city || row.state ? `${row.city || ''}, ${row.state || ''}` : '—')}</td>
                        <td className="px-4 py-2 font-semibold text-teal-600">
                          {unlocked ? `$${((Number(row.valuation_estimate) || 0) / 1e6).toFixed(1)}M` : <span className="locked-blur">$4.2M</span>}
                        </td>
                        <td className="px-4 py-2">
                          {row.debt_maturity_flag
                            ? <div className="flex items-center gap-1 text-red-500"><AlertTriangle size={12} /><span className="text-xs">Flagged</span></div>
                            : <span className="text-xs text-slate-300">—</span>}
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
          title={String(v.drawerRow.property_name || 'Property')} subtitle={String(v.drawerRow.property_type || '')}
          tabs={['Overview', 'Ownership', 'Debt', 'Valuation']} accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['property_type', 'city', 'state', 'zip_code'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Ownership' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow!.owner_name || 'No ownership data') : <span className="locked-blur">LLC Holdings Group</span>}</div>}
              {tab === 'Debt' && (
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <p className="text-xs text-slate-400 mb-1">Debt Maturity Flag</p>
                    <Badge label={String(v.drawerRow!.debt_maturity_flag ?? 'unknown')} color={v.drawerRow!.debt_maturity_flag ? 'red' : 'green'} />
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <p className="text-xs text-slate-400 mb-1">Loan Amount</p>
                    <p className="text-sm font-medium">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow!.loan_amount || '—') : <span className="locked-blur">$2.1M</span>}</p>
                  </div>
                </div>
              )}
              {tab === 'Valuation' && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-400 mb-1">Estimated Value</p>
                  <p className="text-2xl font-bold text-teal-600">{v.isUnlocked(String(v.drawerRow!.id)) ? `$${((Number(v.drawerRow!.valuation_estimate) || 0) / 1e6).toFixed(2)}M` : <span className="locked-blur">$4.2M</span>}</p>
                </div>
              )}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

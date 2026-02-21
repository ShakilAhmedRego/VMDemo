'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square, AlertTriangle } from 'lucide-react'
import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const ACCENT = '#f59e0b'

export default function SupplyintelDashboard() {
  const v = useVerticalData('supplyintel')
  if (v.loading) return <Spinner />

  const highRisk = v.rows.filter(r => Number(r.risk_score) >= 70).length
  const avgRisk = v.rows.length
    ? Math.round(v.rows.reduce((s, r) => s + (Number(r.risk_score) || 0), 0) / v.rows.length)
    : 0
  const compliant = v.rows.filter(r => r.compliance_status === 'compliant').length
  const nonCompliant = v.rows.filter(r => r.compliance_status === 'non-compliant').length

  const scatterData = v.rows.slice(0, 30).map(r => ({
    risk: Number(r.risk_score) || 0,
    lead: Number(r.lead_time_days) || 0,
    name: String(r.supplier_name || ''),
  }))

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="High Risk" value={highRisk} sub="risk score ≥ 70" icon="⚠️" accent="#ef4444" />
        <KPICard label="Avg Risk Score" value={avgRisk} sub="out of 100" icon="📊" accent={ACCENT} />
        <KPICard label="Compliant" value={compliant} sub="suppliers" icon="✅" accent="#10b981" />
        <KPICard label="Non-Compliant" value={nonCompliant} sub="suppliers" icon="❌" accent="#ef4444" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5 col-span-1">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Risk vs Lead Time</h3>
          <ResponsiveContainer width="100%" height={200}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="risk" name="Risk" tick={{ fontSize: 10 }} label={{ value: 'Risk Score', fontSize: 10, position: 'insideBottom', offset: -5 }} />
              <YAxis dataKey="lead" name="Lead Time" tick={{ fontSize: 10 }} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Scatter data={scatterData} fill={ACCENT} opacity={0.7} />
            </ScatterChart>
          </ResponsiveContainer>
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Suppliers</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No suppliers found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Supplier</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Country</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Risk Score</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Compliance</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {v.rows.map(row => {
                    const id = String(row.id)
                    const unlocked = v.isUnlocked(id)
                    const risk = Number(row.risk_score) || 0
                    return (
                      <tr key={id} className="table-row-hover border-b border-slate-50 dark:border-slate-800/50" onClick={() => v.setDrawerRow(row)}>
                        <td className="px-4 py-2" onClick={e => { e.stopPropagation(); v.toggleSelected(id) }}>
                          {v.selected.has(id) ? <CheckSquare size={15} style={{ color: ACCENT }} /> : <Square size={15} className="text-slate-300" />}
                        </td>
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[160px] truncate">{String(row.supplier_name || '—')}</td>
                        <td className="px-4 py-2 text-slate-500">{String(row.country || '—')}</td>
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-2">
                            {risk >= 70 && <AlertTriangle size={12} className="text-red-500" />}
                            <span className={`font-semibold text-xs ${risk >= 70 ? 'text-red-500' : risk >= 40 ? 'text-amber-500' : 'text-emerald-500'}`}>{risk}</span>
                          </div>
                        </td>
                        <td className="px-4 py-2">
                          <Badge
                            label={String(row.compliance_status || '—')}
                            color={row.compliance_status === 'compliant' ? 'green' : row.compliance_status === 'non-compliant' ? 'red' : 'yellow'}
                          />
                        </td>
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
        <Drawer open={!!v.drawerRow} onClose={() => v.setDrawerRow(null)}
          title={String(v.drawerRow.supplier_name || 'Supplier')}
          subtitle={String(v.drawerRow.country || '')}
          tabs={['Overview', 'Risk', 'Logistics', 'Certifications']}
          accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['country', 'region', 'tier', 'primary_category'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Risk' && (
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <p className="text-xs text-slate-400 mb-1">Risk Score</p>
                    <p className="text-2xl font-bold text-amber-500">{String(v.drawerRow!.risk_score || '—')}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <p className="text-xs text-slate-400 mb-1">Compliance</p>
                    <p className="text-sm font-medium">{String(v.drawerRow!.compliance_status || '—')}</p>
                  </div>
                </div>
              )}
              {tab === 'Logistics' && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-400 mb-1">Lead Time (days)</p>
                  <p className="text-sm font-medium">{String(v.drawerRow!.lead_time_days || '—')}</p>
                </div>
              )}
              {tab === 'Certifications' && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">
                  {String(v.drawerRow!.certifications || 'No certification data')}
                </div>
              )}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

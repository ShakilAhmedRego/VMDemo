'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, Unlock, CheckSquare, Square } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

const ACCENT = '#6366f1'

const STAGE_COLORS: Record<string, string> = {
  seed: '#a855f7',
  'series-a': '#3b82f6',
  'series-b': '#06b6d4',
  'series-c': '#10b981',
  growth: '#f59e0b',
  ipo: '#ef4444',
}

export default function DealflowDashboard() {
  const v = useVerticalData('dealflow')

  if (v.loading) return <Spinner />

  // KPIs
  const totalRaised = v.rows.reduce((s, r) => s + (Number(r.total_raised) || 0), 0)
  const avgIntel = v.rows.length
    ? Math.round(v.rows.reduce((s, r) => s + (Number(r.intelligence_score) || 0), 0) / v.rows.length)
    : 0
  const stageMap: Record<string, number> = {}
  v.rows.forEach(r => {
    const st = String(r.funding_stage || 'unknown')
    stageMap[st] = (stageMap[st] || 0) + 1
  })
  const stageData = Object.entries(stageMap).map(([stage, count]) => ({ stage, count }))

  const idField = 'id'

  return (
    <div className="flex flex-col gap-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard
          label="Total Raised"
          value={`$${(totalRaised / 1e6).toFixed(1)}M`}
          sub="across all companies"
          icon="💰"
          accent={ACCENT}
        />
        <KPICard
          label="Companies"
          value={v.rows.length}
          sub="in dataset"
          icon="🏢"
          accent={ACCENT}
        />
        <KPICard
          label="Avg Intelligence"
          value={`${avgIntel}`}
          sub="score out of 100"
          icon="🧠"
          accent={ACCENT}
        />
        <KPICard
          label="Unlocked"
          value={v.unlockedIds.size}
          sub={`of ${v.rows.length} records`}
          icon="🔓"
          accent={ACCENT}
        />
      </div>

      {/* Chart + Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stage Distribution */}
        <Card className="p-5 col-span-1">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Stage Distribution</h3>
          {stageData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stageData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="stage" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {stageData.map((entry, i) => (
                    <Cell key={i} fill={STAGE_COLORS[entry.stage] ?? '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Empty message="No stage data" />
          )}
        </Card>

        {/* Table */}
        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Companies</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? (
            <Empty message="No companies found" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 text-left w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Company</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Stage</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Total Raised</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Sector</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {v.rows.map((row) => {
                    const id = String(row[idField] ?? row.id)
                    const unlocked = v.isUnlocked(id)
                    const sel = v.selected.has(id)
                    return (
                      <tr
                        key={id}
                        className="table-row-hover border-b border-slate-50 dark:border-slate-800/50"
                        onClick={() => v.setDrawerRow(row)}
                      >
                        <td className="px-4 py-2" onClick={e => { e.stopPropagation(); v.toggleSelected(id) }}>
                          {sel
                            ? <CheckSquare size={15} style={{ color: ACCENT }} />
                            : <Square size={15} className="text-slate-300 dark:text-slate-600" />
                          }
                        </td>
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[180px] truncate">
                          {String(row.company_name || '—')}
                        </td>
                        <td className="px-4 py-2">
                          <Badge
                            label={String(row.funding_stage || '—')}
                            color={row.funding_stage === 'seed' ? 'purple' : row.funding_stage === 'series-a' ? 'blue' : 'gray'}
                          />
                        </td>
                        <td className="px-4 py-2 text-slate-600 dark:text-slate-400">
                          {unlocked
                            ? `$${((Number(row.total_raised) || 0) / 1e6).toFixed(1)}M`
                            : <span className="locked-blur text-slate-300">$12.4M</span>
                          }
                        </td>
                        <td className="px-4 py-2 text-slate-500 dark:text-slate-400 max-w-[120px] truncate">
                          {String(row.sector || '—')}
                        </td>
                        <td className="px-4 py-2">
                          {unlocked
                            ? <Badge label="Unlocked" color="green" />
                            : <Lock size={12} className="text-slate-300" />
                          }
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

      {/* Unlock Bar */}
      <UnlockBar
        selectedCount={v.selected.size}
        newCount={v.newSelections.length}
        loading={v.unlocking}
        onUnlock={v.handleUnlock}
        accent={ACCENT}
      />

      {/* Drawer */}
      {v.drawerRow && (
        <Drawer
          open={!!v.drawerRow}
          onClose={() => v.setDrawerRow(null)}
          title={String(v.drawerRow.company_name || 'Company')}
          subtitle={String(v.drawerRow.funding_stage || '')}
          tabs={['Overview', 'Investors', 'Financials', 'Workflow']}
          accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
          onUnlock={() => {
            const id = String(v.drawerRow!.id)
            v.toggleSelected(id)
            v.handleUnlock()
          }}
        >
          {(tab) => (
            <div className="space-y-4">
              {tab === 'Overview' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1">Sector</p>
                      <p className="text-sm font-medium">{String(v.drawerRow!.sector || '—')}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1">Stage</p>
                      <p className="text-sm font-medium">{String(v.drawerRow!.funding_stage || '—')}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1">Country</p>
                      <p className="text-sm font-medium">{String(v.drawerRow!.country || '—')}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1">Founded</p>
                      <p className="text-sm font-medium">{String(v.drawerRow!.founded_year || '—')}</p>
                    </div>
                  </div>
                </>
              )}
              {tab === 'Investors' && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">
                  {v.isUnlocked(String(v.drawerRow!.id))
                    ? String(v.drawerRow!.investors || 'No investor data available')
                    : <span className="locked-blur">Accel, Sequoia Capital, YC W22</span>
                  }
                </div>
              )}
              {tab === 'Financials' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <p className="text-xs text-slate-400 mb-1">Total Raised</p>
                    <p className="text-lg font-semibold text-indigo-600">
                      {v.isUnlocked(String(v.drawerRow!.id))
                        ? `$${((Number(v.drawerRow!.total_raised) || 0) / 1e6).toFixed(2)}M`
                        : <span className="locked-blur">$12.4M</span>
                      }
                    </p>
                  </div>
                </div>
              )}
              {tab === 'Workflow' && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">
                  {String(v.drawerRow!.workflow_status || 'No workflow status set')}
                </div>
              )}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

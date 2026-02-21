'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square } from 'lucide-react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts'

const ACCENT = '#a855f7'

export default function GamingintelDashboard() {
  const v = useVerticalData('gamingintel')
  if (v.loading) return <Spinner />

  const avgMetacritic = v.rows.length ? Math.round(v.rows.reduce((s, r) => s + (Number(r.avg_metacritic) || 0), 0) / v.rows.length) : 0
  const engineMap: Record<string, number> = {}
  v.rows.forEach(r => {
    const e = String(r.engine_used || 'Unknown')
    engineMap[e] = (engineMap[e] || 0) + 1
  })
  const topEngines = Object.entries(engineMap).sort((a, b) => b[1] - a[1]).slice(0, 5)

  const stageMap: Record<string, number> = {}
  v.rows.forEach(r => {
    const s = String(r.funding_stage || 'unknown')
    stageMap[s] = (stageMap[s] || 0) + 1
  })

  const radarData = topEngines.map(([engine, count]) => ({ engine, count }))

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Avg Metacritic" value={avgMetacritic} sub="average score" icon="🎮" accent={ACCENT} />
        <KPICard label="Studios" value={v.rows.length} sub="in dataset" icon="🏭" accent={ACCENT} />
        <KPICard label="Engines Used" value={Object.keys(engineMap).length} sub="distinct" icon="⚙️" accent={ACCENT} />
        <KPICard label="Unlocked" value={v.unlockedIds.size} sub="studios" icon="🔓" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Engine Usage</h3>
          <div className="space-y-2">
            {topEngines.map(([engine, count]) => (
              <div key={engine} className="flex items-center gap-3">
                <span className="text-xs text-slate-500 w-24 truncate">{engine}</span>
                <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                  <div
                    className="h-2 rounded-full"
                    style={{ width: `${Math.min(100, (count / v.rows.length) * 100)}%`, background: ACCENT }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 w-6">{count}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Game Studios</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No studios found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Studio</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Engine</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Metacritic</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Country</th>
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
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[150px] truncate">{String(row.studio_name || '—')}</td>
                        <td className="px-4 py-2"><Badge label={String(row.engine_used || '—')} color="purple" /></td>
                        <td className="px-4 py-2 font-semibold text-purple-600">{String(row.avg_metacritic || '—')}</td>
                        <td className="px-4 py-2 text-slate-500">{String(row.country || '—')}</td>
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
          title={String(v.drawerRow.studio_name || 'Studio')} subtitle={String(v.drawerRow.country || '')}
          tabs={['Overview', 'Tech & Team', 'Releases', 'Community']} accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['country', 'founded_year', 'team_size', 'funding_stage'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Tech & Team' && (
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <p className="text-xs text-slate-400 mb-1">Engine</p>
                    <p className="text-sm font-medium">{String(v.drawerRow!.engine_used || '—')}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <p className="text-xs text-slate-400 mb-1">Tech Stack</p>
                    <p className="text-sm font-medium">{String(v.drawerRow!.tech_stack || '—')}</p>
                  </div>
                </div>
              )}
              {tab === 'Releases' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{String(v.drawerRow!.games_released || v.drawerRow!.recent_releases || 'No release data')}</div>}
              {tab === 'Community' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{String(v.drawerRow!.community_size || v.drawerRow!.social_following || 'No community data')}</div>}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

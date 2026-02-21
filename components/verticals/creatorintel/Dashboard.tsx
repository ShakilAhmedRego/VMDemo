'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const ACCENT = '#f97316'
const PLATFORM_COLORS: Record<string, string> = {
  instagram: '#e1306c', youtube: '#ff0000', tiktok: '#010101', twitter: '#1da1f2', twitch: '#9146ff',
}

export default function CreatorintelDashboard() {
  const v = useVerticalData('creatorintel')
  if (v.loading) return <Spinner />

  const totalFollowers = v.rows.reduce((s, r) => s + (Number(r.followers) || 0), 0)
  const verified = v.rows.filter(r => r.is_verified === true).length
  const avgEngagement = v.rows.length ? (v.rows.reduce((s, r) => s + (Number(r.engagement_rate) || 0), 0) / v.rows.length).toFixed(2) : 0

  const platformMap: Record<string, number> = {}
  v.rows.forEach(r => {
    const p = String(r.primary_platform || 'other')
    platformMap[p] = (platformMap[p] || 0) + 1
  })
  const platformData = Object.entries(platformMap).map(([platform, count]) => ({ platform, count }))

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Total Followers" value={`${(totalFollowers / 1e6).toFixed(1)}M`} sub="combined reach" icon="👥" accent={ACCENT} />
        <KPICard label="Verified" value={verified} sub="creators" icon="✅" accent={ACCENT} />
        <KPICard label="Avg Engagement" value={`${avgEngagement}%`} sub="rate" icon="💬" accent={ACCENT} />
        <KPICard label="Creators" value={v.rows.length} sub="tracked" icon="⭐" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Platform Breakdown</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={platformData}>
              <XAxis dataKey="platform" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {platformData.map((entry, i) => (
                  <Cell key={i} fill={PLATFORM_COLORS[entry.platform] ?? ACCENT} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Creators</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No creators found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Creator</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Platform</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Followers</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Engagement</th>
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
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[150px] truncate">{String(row.creator_name || '—')}</td>
                        <td className="px-4 py-2">
                          <Badge label={String(row.primary_platform || '—')} color="gray" />
                        </td>
                        <td className="px-4 py-2 font-semibold text-orange-600">
                          {((Number(row.followers) || 0) / 1e3).toFixed(0)}K
                        </td>
                        <td className="px-4 py-2 text-slate-500">
                          {unlocked ? `${(Number(row.engagement_rate) || 0).toFixed(2)}%` : <span className="locked-blur">4.2%</span>}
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
          title={String(v.drawerRow.creator_name || 'Creator')} subtitle={String(v.drawerRow.primary_platform || '')}
          tabs={['Overview', 'Audience', 'Performance', 'Brand Collabs']} accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['primary_platform', 'niche', 'country', 'is_verified'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] ?? '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Audience' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow!.audience_demographics || 'No audience data') : <span className="locked-blur">18-34 female, US 45%</span>}</div>}
              {tab === 'Performance' && (
                <div className="grid grid-cols-2 gap-3">
                  {['followers', 'engagement_rate', 'avg_views', 'post_frequency'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-bold text-orange-600">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Brand Collabs' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{String(v.drawerRow!.brand_partnerships || 'No brand collaboration data')}</div>}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

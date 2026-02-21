'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const ACCENT = '#0ea5e9'

export default function AcademicintelDashboard() {
  const v = useVerticalData('academicintel')
  if (v.loading) return <Spinner />

  const totalCitations = v.rows.reduce((s, r) => s + (Number(r.citation_count) || 0), 0)
  const openAccess = v.rows.filter(r => r.is_open_access === true).length
  const avgCollab = v.rows.length ? Math.round(v.rows.reduce((s, r) => s + (Number(r.collaboration_score) || 0), 0) / v.rows.length) : 0

  const citBuckets = [0, 10, 50, 100, 500, 1000]
  const histData = citBuckets.slice(0, -1).map((min, i) => ({
    range: `${min}-${citBuckets[i + 1]}`,
    count: v.rows.filter(r => Number(r.citation_count) >= min && Number(r.citation_count) < citBuckets[i + 1]).length,
  }))

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Total Citations" value={totalCitations.toLocaleString()} sub="across all papers" icon="📚" accent={ACCENT} />
        <KPICard label="Open Access" value={openAccess} sub="papers" icon="🔓" accent={ACCENT} />
        <KPICard label="Avg Collab Score" value={avgCollab} sub="/100" icon="🤝" accent={ACCENT} />
        <KPICard label="Papers" value={v.rows.length} sub="in dataset" icon="📄" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Citation Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={histData}>
              <XAxis dataKey="range" tick={{ fontSize: 9 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="count" fill={ACCENT} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Research Papers</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No papers found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Title</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">DOI</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Citations</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">OA</th>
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
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[200px] truncate">{String(row.title || '—')}</td>
                        <td className="px-4 py-2 text-slate-400 text-xs font-mono max-w-[100px] truncate">
                          {unlocked ? String(row.doi || '—') : <span className="locked-blur">10.xxxx/yyy</span>}
                        </td>
                        <td className="px-4 py-2 font-semibold text-sky-600">{String(row.citation_count || 0)}</td>
                        <td className="px-4 py-2">
                          {row.is_open_access ? <Badge label="Open" color="green" /> : <Badge label="Closed" color="gray" />}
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
          title={String(v.drawerRow.title || 'Paper')} subtitle={String(v.drawerRow.journal || '')}
          tabs={['Overview', 'Authors', 'Metrics', 'Funding']} accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['journal', 'published_year', 'field_of_study', 'is_open_access'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] ?? '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Authors' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{v.isUnlocked(String(v.drawerRow!.id)) ? String(v.drawerRow!.authors || 'No author data') : <span className="locked-blur">Dr. Smith, Prof. Johnson, et al.</span>}</div>}
              {tab === 'Metrics' && (
                <div className="grid grid-cols-2 gap-3">
                  {['citation_count', 'h_index', 'collaboration_score', 'impact_factor'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-lg font-bold text-sky-600">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Funding' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{String(v.drawerRow!.funding_source || 'No funding data')}</div>}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

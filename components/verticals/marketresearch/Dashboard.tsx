'use client'

import { useVerticalData } from '../useVerticalData'
import { KPICard, Badge, Card, Spinner, Empty } from '@/components/ui'
import UnlockBar from '@/components/shell/UnlockBar'
import Drawer from '@/components/shell/Drawer'
import { Lock, CheckSquare, Square } from 'lucide-react'
import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ZAxis } from 'recharts'

const ACCENT = '#ec4899'

export default function MarketresearchDashboard() {
  const v = useVerticalData('marketresearch')
  if (v.loading) return <Spinner />

  const avgTrend = v.rows.length ? Math.round(v.rows.reduce((s, r) => s + (Number(r.trend_score) || 0), 0) / v.rows.length) : 0
  const avgSentiment = v.rows.length ? Math.round(v.rows.reduce((s, r) => s + (Number(r.sentiment_score) || 0), 0) / v.rows.length) : 0
  const categories = new Set(v.rows.map(r => String(r.category || ''))).size

  const scatter = v.rows.slice(0, 40).map(r => ({
    trend: Number(r.trend_score) || 0,
    sentiment: Number(r.sentiment_score) || 0,
    name: String(r.brand_name || ''),
  }))

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Avg Trend Score" value={avgTrend} sub="/100" icon="📈" accent={ACCENT} />
        <KPICard label="Avg Sentiment" value={avgSentiment} sub="/100" icon="😊" accent={ACCENT} />
        <KPICard label="Categories" value={categories} sub="distinct" icon="🏷️" accent={ACCENT} />
        <KPICard label="Entities" value={v.rows.length} sub="tracked" icon="📊" accent={ACCENT} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">Trend vs Sentiment</h3>
          <ResponsiveContainer width="100%" height={200}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="trend" name="Trend" tick={{ fontSize: 10 }} />
              <YAxis dataKey="sentiment" name="Sentiment" tick={{ fontSize: 10 }} />
              <ZAxis range={[40, 40]} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(v) => [v, '']} />
              <Scatter data={scatter} fill={ACCENT} opacity={0.6} />
            </ScatterChart>
          </ResponsiveContainer>
        </Card>

        <Card className="col-span-2 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Market Entities</h3>
            <span className="text-xs text-slate-400">{v.rows.length} results</span>
          </div>
          {v.rows.length === 0 ? <Empty message="No entities found" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="px-4 py-2 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Brand</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Category</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Trend</th>
                    <th className="px-4 py-2 text-left text-xs text-slate-400 font-medium">Sentiment</th>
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
                        <td className="px-4 py-2 font-medium text-slate-900 dark:text-white max-w-[160px] truncate">{String(row.brand_name || '—')}</td>
                        <td className="px-4 py-2"><Badge label={String(row.category || '—')} color="gray" /></td>
                        <td className="px-4 py-2">
                          <span className="font-semibold text-xs text-pink-600">{String(row.trend_score || '—')}</span>
                        </td>
                        <td className="px-4 py-2">
                          <span className="font-semibold text-xs text-emerald-600">{String(row.sentiment_score || '—')}</span>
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
          title={String(v.drawerRow.brand_name || 'Entity')} subtitle={String(v.drawerRow.category || '')}
          tabs={['Overview', 'Trends', 'Sentiment', 'Products']} accent={ACCENT}
          isLocked={!v.isUnlocked(String(v.drawerRow.id))}
        >
          {(tab) => (
            <div className="space-y-3">
              {tab === 'Overview' && (
                <div className="grid grid-cols-2 gap-3">
                  {['category', 'subcategory', 'market_region', 'data_source'].map(k => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1 capitalize">{k.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium">{String(v.drawerRow![k] || '—')}</p>
                    </div>
                  ))}
                </div>
              )}
              {tab === 'Trends' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"><p className="text-xs text-slate-400 mb-1">Trend Score</p><p className="text-2xl font-bold text-pink-500">{String(v.drawerRow!.trend_score || '—')}</p></div>}
              {tab === 'Sentiment' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"><p className="text-xs text-slate-400 mb-1">Sentiment Score</p><p className="text-2xl font-bold text-emerald-500">{String(v.drawerRow!.sentiment_score || '—')}</p></div>}
              {tab === 'Products' && <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-500">{String(v.drawerRow!.products || 'No product data')}</div>}
            </div>
          )}
        </Drawer>
      )}
    </div>
  )
}

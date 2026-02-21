import TopNav from '@/components/shell/TopNav'
import VerticalRenderer from '@/components/verticals/VerticalRenderer'
import { getVertical, VERTICALS } from '@/lib/verticals'
import { notFound } from 'next/navigation'

interface PageProps {
  params: { verticalKey: string }
}

export function generateStaticParams() {
  return VERTICALS.map(v => ({ verticalKey: v.key }))
}

export default function VerticalPage({ params }: PageProps) {
  const vertical = getVertical(params.verticalKey)

  if (!vertical) {
    notFound()
  }

  return (
    <>
      <TopNav verticalKey={vertical.key} breadcrumb={vertical.label} />
      <main className="max-w-screen-2xl mx-auto px-6 py-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="text-3xl">{vertical.icon}</span>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white" style={{ fontFamily: 'Syne, sans-serif' }}>
              {vertical.label}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{vertical.description}</p>
          </div>
          <div
            className="ml-auto w-1.5 h-8 rounded-full"
            style={{ background: vertical.accent }}
          />
        </div>
        <VerticalRenderer verticalKey={vertical.key} />
      </main>
    </>
  )
}

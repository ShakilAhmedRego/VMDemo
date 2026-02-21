import TopNav from '@/components/shell/TopNav'
import { VERTICALS } from '@/lib/verticals'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Default — TopNav will use current vertical from page context
  // The shell is stateless here; TopNav reads vertical from URL
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {children}
    </div>
  )
}

'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useDashboardStore } from '@/hooks/use-dashboard-store'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeft, faClipboardList, faTriangleExclamation, faSyncAlt, faSignOutAlt } from '@fortawesome/free-solid-svg-icons'
import { useToast } from '@/components/ui/toast'

interface TopNavProps {
  projectId: string
  onStandupClick: () => void
  onSosClick: () => void
  sosCount: number
}

export function TopNav({ projectId, onStandupClick, onSosClick, sosCount }: TopNavProps) {
  const router = useRouter()
  const { toast } = useToast()
  const { organization, loadProject } = useDashboardStore()
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await loadProject(projectId)
      toast('Data refreshed', 'success')
    } catch { /* handled by store */ }
    setRefreshing(false)
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-3 bg-bg-card/80 backdrop-blur-xl border-b border-border-default">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <img src="/logo.svg" alt="DashboardPro" className="w-7 h-7 rounded-[6px]" />
          <span className="text-sm font-medium">Dashboard<strong>Pro</strong></span>
        </div>
        {organization && (
          <span className="text-xs font-medium text-text-secondary bg-bg-surface px-3 py-1 rounded-full border border-border-default">
            {organization.name}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        <button onClick={() => router.push('/projects')} className="w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-surface transition-colors" title="Back to Projects">
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
        <button onClick={onStandupClick} className="flex items-center gap-2 px-3 py-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-surface transition-colors text-sm">
          <FontAwesomeIcon icon={faClipboardList} /> <span>Standup</span>
        </button>
        <button onClick={onSosClick} className="relative flex items-center gap-2 px-3 py-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-surface transition-colors text-sm">
          <FontAwesomeIcon icon={faTriangleExclamation} /> <span>SOS</span>
          {sosCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center text-[0.6rem] font-bold bg-status-red text-white rounded-full px-1">
              {sosCount}
            </span>
          )}
        </button>
        <button onClick={handleRefresh} className={`w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-surface transition-colors ${refreshing ? 'animate-spin' : ''}`} title="Refresh">
          <FontAwesomeIcon icon={faSyncAlt} />
        </button>
        <button onClick={handleLogout} className="w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:text-status-red hover:bg-bg-surface transition-colors" title="Logout">
          <FontAwesomeIcon icon={faSignOutAlt} />
        </button>
      </div>
    </nav>
  )
}

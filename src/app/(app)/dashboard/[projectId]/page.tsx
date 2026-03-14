'use client'
import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { useDashboardStore } from '@/hooks/use-dashboard-store'
import { useToast } from '@/components/ui/toast'
import { TopNav } from '@/components/dashboard/top-nav'
import { StatsRow } from '@/components/dashboard/stats-row'
import { MembersGrid } from '@/components/dashboard/members-grid'
import { ChartsSection } from '@/components/dashboard/charts-section'
import { LoadingOverlay } from '@/components/ui/loading-overlay'
import { MemberModal } from '@/components/dashboard/member-modal'
import { TicketPanel } from '@/components/dashboard/ticket-panel'
import { SOSPanel } from '@/components/dashboard/sos-panel'
import { StandupPanel } from '@/components/dashboard/standup-panel'
import type { MemberData } from '@/lib/types'

export default function DashboardPage() {
  const params = useParams()
  const projectId = params.projectId as string
  const { toast } = useToast()
  const { isLoading, loadingText, loadProject, provider } = useDashboardStore()

  const [selectedMember, setSelectedMember] = useState<MemberData | null>(null)
  const [ticketId, setTicketId] = useState<string | null>(null)
  const [sosOpen, setSosOpen] = useState(false)
  const [standupOpen, setStandupOpen] = useState(false)
  const [sosCount, setSosCount] = useState(0)

  useEffect(() => {
    loadProject(projectId).catch((err: Error) => {
      toast(`Failed to load project: ${err.message}`, 'error')
    })
  }, [projectId, loadProject, toast])

  // Escape key handling — deepest panel first
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (ticketId) setTicketId(null)
        else if (sosOpen) setSosOpen(false)
        else if (standupOpen) setStandupOpen(false)
        else if (selectedMember) setSelectedMember(null)
      }
    }
    document.addEventListener('keydown', handleEsc)
    return () => document.removeEventListener('keydown', handleEsc)
  }, [ticketId, sosOpen, standupOpen, selectedMember])

  return (
    <div className="min-h-screen">
      <TopNav
        projectId={projectId}
        onStandupClick={() => setStandupOpen(true)}
        onSosClick={() => setSosOpen(true)}
        sosCount={sosCount}
      />

      <StatsRow />
      <MembersGrid onMemberClick={(member) => setSelectedMember(member)} />
      <ChartsSection />

      <LoadingOverlay show={isLoading} text={loadingText} />

      <MemberModal
        member={selectedMember}
        onClose={() => setSelectedMember(null)}
        onIssueClick={(id) => setTicketId(id)}
      />

      <TicketPanel
        issueId={ticketId}
        projectId={projectId}
        provider={provider}
        onClose={() => setTicketId(null)}
      />

      <SOSPanel
        isOpen={sosOpen}
        onClose={() => setSosOpen(false)}
        projectId={projectId}
        provider={provider}
        onIssueClick={(id) => setTicketId(id)}
        onAlertCount={setSosCount}
      />

      <StandupPanel
        isOpen={standupOpen}
        onClose={() => setStandupOpen(false)}
        onIssueClick={(id) => setTicketId(id)}
      />
    </div>
  )
}

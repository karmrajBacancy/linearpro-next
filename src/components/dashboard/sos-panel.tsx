'use client'
import { useState, useEffect } from 'react'
import { SlidePanel } from '@/components/ui/slide-panel'
import { useDashboardStore } from '@/hooks/use-dashboard-store'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTriangleExclamation, faCheckCircle, faClock, faUser, faPeopleGroup, faComments, faCalendarPlus, faMagnifyingGlass, faCircleExclamation, faArrowUp } from '@fortawesome/free-solid-svg-icons'
import { timeAgo } from '@/lib/utils'

interface SOSPanelProps {
  isOpen: boolean
  onClose: () => void
  projectId: string
  provider: 'linear' | 'jira'
  onIssueClick: (issueId: string) => void
  onAlertCount: (count: number) => void
}

export function SOSPanel({ isOpen, onClose, projectId, provider, onIssueClick, onAlertCount }: SOSPanelProps) {
  const { issues } = useDashboardStore()
  const [alerts, setAlerts] = useState<any[]>([])
  const [analyzing, setAnalyzing] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    analyze()
  }, [isOpen])

  const analyze = async () => {
    setAnalyzing(true)
    const now = new Date()
    const TWO_DAYS = 2 * 24 * 60 * 60 * 1000
    const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000

    const excludeTypes = ['completed', 'cancelled', 'triage', 'backlog']
    const excludeNames = ['triage', 'cancel', 'cancelled', 'duplicate', 'backlog', 'done']

    const highPriority = issues.filter(i => {
      if (i.priority !== 1 && i.priority !== 2) return false
      const stateType = (i.state?.type || '').toLowerCase()
      const stateName = (i.state?.name || '').toLowerCase()
      if (excludeTypes.includes(stateType)) return false
      if (excludeNames.some(n => stateName.includes(n))) return false
      return true
    })

    const candidates = highPriority.filter(i => {
      const updated = new Date(i.updatedAt)
      const staleMs = now.getTime() - updated.getTime()
      return staleMs >= TWO_DAYS && staleMs <= SEVEN_DAYS
    })

    const results: any[] = []
    const batchSize = 10

    for (let i = 0; i < candidates.length; i += batchSize) {
      const batch = candidates.slice(i, i + batchSize)
      const details = await Promise.all(batch.map(async (issue) => {
        try {
          if (provider === 'linear') {
            const res = await fetch('/api/linear/query', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ projectId, query: `query($id: String!) { issue(id: $id) { id identifier title state { name color type } assignee { name displayName } comments { nodes { id createdAt user { name } } } history(first: 15) { nodes { id createdAt fromState { name color } toState { name color } } } priority priorityLabel updatedAt createdAt } }`, variables: { id: issue.id } })
            })
            const json = await res.json()
            return json.issue
          } else {
            const res = await fetch('/api/jira/request', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ projectId, endpoint: `/rest/api/3/issue/${issue.id}?expand=changelog&fields=summary,status,priority,assignee,comment,created,updated` })
            })
            return await res.json()
          }
        } catch { return null }
      }))

      details.forEach((detail, idx) => {
        if (!detail) return
        const issue = batch[idx]
        const comments = detail.comments?.nodes || []
        const lastComment = comments.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
        const timeSinceComment = lastComment ? now.getTime() - new Date(lastComment.createdAt).getTime() : Infinity
        const timeSinceUpdate = now.getTime() - new Date(detail.updatedAt || issue.updatedAt).getTime()
        const lastActivity = Math.min(timeSinceUpdate, timeSinceComment)
        const staleDays = Math.floor(lastActivity / (24 * 60 * 60 * 1000))

        if (lastActivity < TWO_DAYS || lastActivity > SEVEN_DAYS) return

        const reasons: string[] = []
        if (comments.length === 0) reasons.push('No comments or responses')
        else if (timeSinceComment > TWO_DAYS) reasons.push(`Last comment ${Math.floor(timeSinceComment / 86400000)}d ago`)

        const severity = issue.priority === 1 || lastActivity >= 4 * 86400000 ? 'critical' : 'warning'
        results.push({ issue, detail, severity, staleDays, reasons, commentCount: comments.length })
      })
    }

    results.sort((a, b) => {
      const sevOrder: Record<string, number> = { critical: 0, warning: 1 }
      if ((sevOrder[a.severity] ?? 2) !== (sevOrder[b.severity] ?? 2)) return (sevOrder[a.severity] ?? 2) - (sevOrder[b.severity] ?? 2)
      return a.staleDays - b.staleDays
    })

    setAlerts(results)
    onAlertCount(results.length)
    setAnalyzing(false)
  }

  const critical = alerts.filter(a => a.severity === 'critical')
  const warning = alerts.filter(a => a.severity === 'warning')

  return (
    <SlidePanel isOpen={isOpen} onClose={onClose}>
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-status-red/15 flex items-center justify-center text-status-red text-xl"><FontAwesomeIcon icon={faTriangleExclamation} /></div>
          <div><h2 className="text-lg font-bold">SOS — Critical Alerts</h2><p className="text-text-muted text-sm">High-priority tickets with no response in 2+ days</p></div>
        </div>

        {analyzing ? (
          <div className="text-center py-12"><div className="w-10 h-10 mx-auto border-3 border-primary/20 border-t-primary rounded-full animate-[spin_1s_linear_infinite] mb-3" /><p className="text-text-secondary text-sm">Analyzing tickets...</p></div>
        ) : alerts.length === 0 ? (
          <div className="text-center py-12">
            <FontAwesomeIcon icon={faCheckCircle} className="text-4xl text-status-green mb-3" />
            <h3 className="text-lg font-semibold mb-1">All Clear!</h3>
            <p className="text-text-secondary text-sm">No high-priority tickets are stale.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-3">
              <div className="bg-bg-surface rounded-xl p-3 text-center"><div className="text-xl font-bold text-status-red">{alerts.length}</div><div className="text-[0.68rem] text-text-muted">Stale</div></div>
              <div className="bg-bg-surface rounded-xl p-3 text-center"><div className="text-xl font-bold text-status-orange">{alerts.filter(a => a.issue.priority === 1).length}</div><div className="text-[0.68rem] text-text-muted">Urgent</div></div>
              <div className="bg-bg-surface rounded-xl p-3 text-center"><div className="text-xl font-bold text-status-yellow">{Math.round(alerts.reduce((s: number, a: any) => s + a.staleDays, 0) / alerts.length)}d</div><div className="text-[0.68rem] text-text-muted">Avg Stale</div></div>
              <div className="bg-bg-surface rounded-xl p-3 text-center"><div className="text-xl font-bold text-status-purple">{alerts.filter(a => a.commentCount === 0).length}</div><div className="text-[0.68rem] text-text-muted">No Comments</div></div>
            </div>

            {[{ items: critical, label: 'Critical', color: 'text-status-red', dotBg: 'bg-status-red' }, { items: warning, label: 'Warning', color: 'text-status-orange', dotBg: 'bg-status-orange' }].map(group => group.items.length > 0 && (
              <div key={group.label}>
                <div className="flex items-center gap-2 mb-3"><span className={`w-2 h-2 rounded-full ${group.dotBg}`} /><span className={`text-sm font-semibold ${group.color}`}>{group.label}</span><span className="text-text-muted text-xs">{group.items.length} tickets</span></div>
                <div className="space-y-2">
                  {group.items.map((a: any) => (
                    <div key={a.issue.id} onClick={() => onIssueClick(a.issue.id)} className="bg-bg-surface rounded-xl p-4 cursor-pointer hover:bg-bg-elevated transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2"><span className="text-primary-light text-xs font-semibold font-mono">{a.detail?.identifier || a.issue.identifier}</span></div>
                        <span className="text-[0.68rem] text-status-red flex items-center gap-1"><FontAwesomeIcon icon={faClock} className="text-[0.5rem]" /> {a.staleDays}d stale</span>
                      </div>
                      <div className="text-sm font-medium mb-2">{a.issue.title}</div>
                      <div className="text-[0.68rem] text-text-muted flex items-center gap-1"><FontAwesomeIcon icon={faMagnifyingGlass} className="text-[0.5rem]" /> {a.reasons.join(' · ')}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </SlidePanel>
  )
}

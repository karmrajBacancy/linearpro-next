'use client'
import { useState, useEffect } from 'react'
import { SlidePanel } from '@/components/ui/slide-panel'
import { useDashboardStore } from '@/hooks/use-dashboard-store'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faClipboardList, faCalendarDay, faChartLine, faHand, faExclamationCircle, faUserSlash, faScaleUnbalanced, faPlusCircle, faTrophy, faCheck, faUser, faPeopleGroup, faInfoCircle, faCircle } from '@fortawesome/free-solid-svg-icons'
import { timeAgo, getColor, getInitials } from '@/lib/utils'

interface StandupPanelProps {
  isOpen: boolean
  onClose: () => void
  onIssueClick: (issueId: string) => void
}

export function StandupPanel({ isOpen, onClose, onIssueClick }: StandupPanelProps) {
  const { issues, memberData } = useDashboardStore()
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    if (!isOpen) return
    const now = new Date()
    const ONE_DAY = 24 * 60 * 60 * 1000
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const threeDaysAgo = new Date(today.getTime() - 3 * ONE_DAY)
    const yesterday = new Date(today.getTime() - ONE_DAY)

    const terminalTypes = ['completed', 'cancelled']
    const activeIssues = issues.filter(i => !terminalTypes.includes(i.state?.type || ''))
    const completedRecently = issues.filter(i => i.state?.type === 'completed' && i.completedAt && new Date(i.completedAt) >= threeDaysAgo)

    const blockers = activeIssues.filter(i => {
      if (i.priority > 2) return false
      const staleDays = (now.getTime() - new Date(i.updatedAt).getTime()) / ONE_DAY
      return staleDays >= 3
    }).map(i => ({ ...i, staleDays: Math.floor((now.getTime() - new Date(i.updatedAt).getTime()) / ONE_DAY) })).sort((a, b) => b.staleDays - a.staleDays).slice(0, 15)

    const unassigned = activeIssues.filter(i => !i.assignee && i.priority <= 3 && i.priority >= 1).slice(0, 10)
    const newIssues = issues.filter(i => new Date(i.createdAt) >= yesterday).sort((a, b) => a.priority - b.priority).slice(0, 10)

    const activeMembersWithIssues = memberData.filter(m => m.issueCount > 0)
    const avgIssues = activeMembersWithIssues.length > 0 ? activeMembersWithIssues.reduce((s, m) => s + m.issueCount, 0) / activeMembersWithIssues.length : 0
    const overloaded = activeMembersWithIssues.filter(m => m.issueCount > avgIssues * 1.6 && m.issueCount >= 5).sort((a, b) => b.issueCount - a.issueCount)
    const completedToday = issues.filter(i => i.state?.type === 'completed' && i.completedAt && new Date(i.completedAt) >= today).length

    const completedByTeam: Record<string, number> = {}
    completedRecently.forEach(i => { const team = i.team?.name || 'Other'; completedByTeam[team] = (completedByTeam[team] || 0) + 1 })

    setData({ blockers, unassigned, newIssues, overloaded, completedRecently, completedByTeam, completedToday, avgIssues, totalActive: activeIssues.length, totalInProgress: activeIssues.filter(i => i.state?.type === 'started').length })
  }, [isOpen, issues, memberData])

  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

  return (
    <SlidePanel isOpen={isOpen} onClose={onClose}>
      <div className="space-y-5">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2"><FontAwesomeIcon icon={faClipboardList} /> Daily Standup Brief</h2>
          <div className="text-text-muted text-sm mt-1 flex items-center gap-1.5"><FontAwesomeIcon icon={faCalendarDay} /> {dateStr}</div>
        </div>

        {!data ? (
          <div className="text-center py-12"><div className="w-10 h-10 mx-auto border-3 border-primary/20 border-t-primary rounded-full animate-[spin_1s_linear_infinite]" /></div>
        ) : (
          <>
            {/* Snapshot */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Active Issues', value: data.totalActive, color: 'text-primary-light' },
                { label: 'In Progress', value: data.totalInProgress, color: 'text-status-yellow' },
                { label: 'Completed Today', value: data.completedToday, color: 'text-status-green' },
                { label: 'Completed (3d)', value: data.completedRecently.length, color: 'text-status-green' },
                { label: 'Blocked/Stale', value: data.blockers.length, color: 'text-status-red' },
                { label: 'Unassigned', value: data.unassigned.length, color: 'text-status-orange' },
              ].map(s => (
                <div key={s.label} className="bg-bg-surface rounded-xl p-3 text-center">
                  <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                  <div className="text-[0.68rem] text-text-muted">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Blockers */}
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-2"><FontAwesomeIcon icon={faHand} className="text-status-red" /> Blockers & Stale</h3>
              {data.blockers.length === 0 ? (
                <div className="text-sm text-text-secondary flex items-center gap-1"><FontAwesomeIcon icon={faCheck} className="text-status-green" /> No blockers</div>
              ) : (
                <div className="space-y-1.5">
                  {data.blockers.map((i: any) => (
                    <div key={i.id} onClick={() => onIssueClick(i.id)} className="bg-bg-surface rounded-lg p-3 text-sm cursor-pointer hover:bg-bg-elevated transition-colors">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-primary-light text-xs font-mono font-semibold">{i.identifier}</span>
                        <span className="text-[0.68rem] text-text-muted">{i.staleDays}d stale — {i.priorityLabel}</span>
                      </div>
                      <div className="truncate">{i.title}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Unassigned */}
            {data.unassigned.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold flex items-center gap-2 mb-2"><FontAwesomeIcon icon={faUserSlash} className="text-status-orange" /> Unassigned ({data.unassigned.length})</h3>
                <div className="space-y-1.5">
                  {data.unassigned.map((i: any) => (
                    <div key={i.id} onClick={() => onIssueClick(i.id)} className="bg-bg-surface rounded-lg p-3 text-sm cursor-pointer hover:bg-bg-elevated transition-colors">
                      <span className="text-primary-light text-xs font-mono font-semibold mr-2">{i.identifier}</span>{i.title}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New Issues */}
            {data.newIssues.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold flex items-center gap-2 mb-2"><FontAwesomeIcon icon={faPlusCircle} className="text-status-blue" /> New Issues ({data.newIssues.length})</h3>
                <div className="space-y-1.5">
                  {data.newIssues.map((i: any) => (
                    <div key={i.id} onClick={() => onIssueClick(i.id)} className="bg-bg-surface rounded-lg p-3 text-sm cursor-pointer hover:bg-bg-elevated transition-colors">
                      <span className="text-primary-light text-xs font-mono font-semibold mr-2">{i.identifier}</span>{i.title}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Workload */}
            {data.overloaded.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold flex items-center gap-2 mb-2"><FontAwesomeIcon icon={faScaleUnbalanced} className="text-status-yellow" /> Workload Alerts</h3>
                <p className="text-xs text-text-secondary mb-2">Average: <strong className="text-text-primary">{data.avgIssues.toFixed(1)}</strong> issues/person</p>
                {data.overloaded.map((m: any) => (
                  <div key={m.id} className="flex items-center gap-3 bg-bg-surface rounded-lg p-3 mb-1.5">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs text-white font-semibold" style={{ background: getColor(m.displayName || m.name) }}>{getInitials(m.displayName || m.name)}</div>
                    <div className="flex-1 min-w-0"><div className="text-sm font-medium truncate">{m.displayName || m.name}</div><div className="text-xs text-text-muted">{m.issueCount} issues</div></div>
                  </div>
                ))}
              </div>
            )}

            {/* Completed summary */}
            {data.completedRecently.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold flex items-center gap-2 mb-2"><FontAwesomeIcon icon={faTrophy} className="text-status-green" /> Completed (3 Days)</h3>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(data.completedByTeam).sort((a: any, b: any) => b[1] - a[1]).map(([team, count]: any) => (
                    <div key={team} className="bg-bg-surface rounded-xl p-3 text-center"><div className="text-lg font-bold text-status-green">{count}</div><div className="text-[0.68rem] text-text-muted truncate">{team}</div></div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </SlidePanel>
  )
}

'use client'
import { useState, useEffect } from 'react'
import { SlidePanel } from '@/components/ui/slide-panel'
import { Avatar } from '@/components/ui/avatar'
import { timeAgo, PRIORITY_COLORS, PRIORITY_ICONS, getColor, getInitials } from '@/lib/utils'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faUser, faPeopleGroup, faCalendarPlus, faArrowsRotate, faGauge, faFolder, faCheckCircle, faAlignLeft, faComments, faClockRotateLeft, faSitemap, faCommentSlash, faLevelUpAlt } from '@fortawesome/free-solid-svg-icons'
import type { Issue } from '@/lib/types'

interface TicketPanelProps {
  issueId: string | null
  projectId: string
  provider: 'linear' | 'jira'
  onClose: () => void
}

export function TicketPanel({ issueId, projectId, provider, onClose }: TicketPanelProps) {
  const [issue, setIssue] = useState<Issue | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!issueId) return
    setLoading(true); setError('')

    const fetchDetail = async () => {
      try {
        let data: Issue
        if (provider === 'linear') {
          const res = await fetch('/api/linear/query', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ projectId, query: `query($id: String!) { issue(id: $id) { id identifier title description priority priorityLabel estimate url assignee { id name displayName email avatarUrl } state { id name color type } team { id name key } labels { nodes { id name color } } comments { nodes { id body createdAt user { id name displayName avatarUrl } } } history(first: 15) { nodes { id createdAt fromState { name color } toState { name color } actor { name } } } createdAt updatedAt completedAt startedAt cycle { id name number } project { id name } parent { id identifier title } children { nodes { id identifier title state { name color type } } } } }`, variables: { id: issueId } })
          })
          const json = await res.json()
          data = json.issue
        } else {
          const res = await fetch('/api/jira/request', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ projectId, endpoint: `/rest/api/3/issue/${issueId}?expand=changelog&fields=summary,description,status,priority,assignee,project,created,updated,resolutiondate,comment,labels,issuetype,parent,subtasks` })
          })
          data = await res.json()
        }
        setIssue(data)
      } catch (err: any) { setError(err.message) }
      setLoading(false)
    }
    fetchDetail()
  }, [issueId, projectId, provider])

  if (!issueId) return null

  const statusColor = issue?.state?.color || '#6e7681'
  const pLabel = issue?.priorityLabel || 'No Priority'
  const pColor = PRIORITY_COLORS[pLabel] || '#5a6270'

  return (
    <SlidePanel isOpen={!!issueId} onClose={onClose}>
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-[spin_1s_linear_infinite]" />
          <p className="text-text-secondary text-sm">Loading ticket details...</p>
        </div>
      ) : error ? (
        <div className="text-center py-16 text-status-red">{error}</div>
      ) : issue ? (
        <div className="space-y-5">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-primary-light font-bold text-sm font-mono">{issue.identifier}</span>
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-md" style={{ background: `${statusColor}22`, color: statusColor }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusColor }} />
                {issue.state?.name}
              </span>
              <span className="text-xs" style={{ color: pColor }}>{pLabel}</span>
            </div>
            <h2 className="text-lg font-bold">{issue.title}</h2>
            {issue.labels?.nodes && issue.labels.nodes.length > 0 && (
              <div className="flex gap-1.5 mt-2 flex-wrap">
                {issue.labels.nodes.map(l => (
                  <span key={l.id} className="text-[0.68rem] px-2 py-0.5 rounded-md border" style={{ color: l.color, borderColor: `${l.color}33`, background: `${l.color}12` }}>{l.name}</span>
                ))}
              </div>
            )}
          </div>

          {/* Meta */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-bg-surface rounded-xl p-3"><div className="text-text-muted text-xs mb-1">Assignee</div><div className="flex items-center gap-1.5"><FontAwesomeIcon icon={faUser} className="text-primary-light text-[0.6rem]" /> {issue.assignee?.displayName || issue.assignee?.name || 'Unassigned'}</div></div>
            <div className="bg-bg-surface rounded-xl p-3"><div className="text-text-muted text-xs mb-1">Team</div><div className="flex items-center gap-1.5"><FontAwesomeIcon icon={faPeopleGroup} className="text-status-blue text-[0.6rem]" /> {issue.team?.name || '—'}</div></div>
            <div className="bg-bg-surface rounded-xl p-3"><div className="text-text-muted text-xs mb-1">Created</div><div>{issue.createdAt ? new Date(issue.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</div></div>
            <div className="bg-bg-surface rounded-xl p-3"><div className="text-text-muted text-xs mb-1">Updated</div><div>{issue.updatedAt ? timeAgo(new Date(issue.updatedAt)) : '—'}</div></div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-semibold text-text-secondary mb-2 flex items-center gap-2"><FontAwesomeIcon icon={faAlignLeft} /> Description</h3>
            {issue.description ? <div className="text-sm text-text-secondary bg-bg-surface rounded-xl p-4 whitespace-pre-wrap">{issue.description}</div> : <div className="text-sm text-text-muted italic">No description provided</div>}
          </div>

          {/* Sub-issues */}
          {issue.children?.nodes && issue.children.nodes.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-text-secondary mb-2 flex items-center gap-2"><FontAwesomeIcon icon={faSitemap} /> Sub-Issues ({issue.children.nodes.length})</h3>
              <div className="space-y-1">
                {issue.children.nodes.map(c => (
                  <div key={c.id} className="flex items-center gap-2 bg-bg-surface rounded-lg p-2.5 text-sm">
                    <span className="inline-flex items-center gap-1 text-[0.68rem] px-2 py-0.5 rounded-md" style={{ background: `${c.state?.color || '#6e7681'}22`, color: c.state?.color || '#6e7681' }}>
                      <span className="w-1 h-1 rounded-full" style={{ background: c.state?.color || '#6e7681' }} /> {c.state?.name}
                    </span>
                    <span className="text-primary-light text-xs font-semibold">{c.identifier}</span>
                    <span className={c.state?.type === 'completed' ? 'line-through text-text-muted' : ''}>{c.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          <div>
            <h3 className="text-sm font-semibold text-text-secondary mb-2 flex items-center gap-2"><FontAwesomeIcon icon={faComments} /> Comments ({issue.comments?.nodes?.length || 0})</h3>
            {(issue.comments?.nodes?.length || 0) > 0 ? (
              <div className="space-y-3">
                {issue.comments!.nodes.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()).map(c => (
                  <div key={c.id} className="bg-bg-surface rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <span className="w-6 h-6 rounded-full flex items-center justify-center text-[0.6rem] text-white" style={{ background: getColor(c.user?.name || 'U') }}>{getInitials(c.user?.name || 'U')}</span>
                        {c.user?.displayName || c.user?.name || 'Unknown'}
                      </div>
                      <span className="text-text-muted text-xs">{timeAgo(new Date(c.createdAt))}</span>
                    </div>
                    <div className="text-sm text-text-secondary whitespace-pre-wrap">{c.body}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-text-muted text-sm flex items-center gap-2"><FontAwesomeIcon icon={faCommentSlash} className="opacity-50" /> No comments yet</div>
            )}
          </div>

          {/* Activity Timeline */}
          <div>
            <h3 className="text-sm font-semibold text-text-secondary mb-2 flex items-center gap-2"><FontAwesomeIcon icon={faClockRotateLeft} /> Activity</h3>
            {(issue.history?.nodes || []).filter(h => h.fromState || h.toState).length > 0 ? (
              <div className="space-y-2">
                {issue.history!.nodes.filter(h => h.fromState || h.toState).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10).map(h => (
                  <div key={h.id} className="flex items-center gap-3 text-sm bg-bg-surface rounded-lg p-2.5">
                    <span className="text-text-muted text-xs shrink-0">{timeAgo(new Date(h.createdAt))}</span>
                    <span><strong>{h.actor?.name || 'System'}</strong> moved from <span style={{ color: h.fromState?.color }}>{h.fromState?.name || '—'}</span> → <span style={{ color: h.toState?.color }} className="font-semibold">{h.toState?.name || '—'}</span></span>
                  </div>
                ))}
              </div>
            ) : <div className="text-text-muted text-sm">No status changes recorded</div>}
          </div>
        </div>
      ) : null}
    </SlidePanel>
  )
}

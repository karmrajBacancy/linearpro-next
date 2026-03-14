'use client'
import { useState, useEffect, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTimes, faCalendarDays, faCircleCheck, faListCheck, faFilter } from '@fortawesome/free-solid-svg-icons'
import { Avatar } from '@/components/ui/avatar'
import { timeAgo, PRIORITY_COLORS, PRIORITY_ICONS } from '@/lib/utils'
import type { MemberData, Issue } from '@/lib/types'

const MemberCharts = dynamic(() => import('./member-charts'), { ssr: false })

interface MemberModalProps {
  member: MemberData | null
  onClose: () => void
  onIssueClick: (issueId: string) => void
}

const TIME_PERIODS = [
  { key: 'all', label: 'All Time' },
  { key: 'today', label: 'Today' },
  { key: '3d', label: 'Last 3 Days' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '15d', label: 'Last 15 Days' },
]

function getCutoffDate(period: string): Date | null {
  if (period === 'all') return null
  const now = new Date()
  const d = new Date(now)
  if (period === 'today') { d.setHours(0,0,0,0) }
  else {
    const days: Record<string, number> = { '3d': 3, '7d': 7, '15d': 15 }
    d.setDate(d.getDate() - (days[period] || 0))
    d.setHours(0,0,0,0)
  }
  return d
}

function filterIssues(issues: Issue[], period: string): Issue[] {
  if (period === 'all') return issues
  const cutoff = getCutoffDate(period)
  if (!cutoff) return issues
  return issues.filter(issue => {
    if (issue.updatedAt && new Date(issue.updatedAt) >= cutoff) return true
    if (issue.completedAt && new Date(issue.completedAt) >= cutoff) return true
    if (issue.startedAt && new Date(issue.startedAt) >= cutoff) return true
    return false
  })
}

export function MemberModal({ member, onClose, onIssueClick }: MemberModalProps) {
  const [period, setPeriod] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => { setPeriod('all'); setStatusFilter('all') }, [member])

  if (!member) return null

  const name = member.displayName || member.name
  const issues = filterIssues(member.issues || [], period)
  const completed = issues.filter(i => i.state?.type === 'completed').length
  const inProgress = issues.filter(i => i.state?.type === 'started').length

  const statusBreakdown: Record<string, number> = {}
  const statusColors: Record<string, string> = {}
  issues.forEach(i => {
    const sn = i.state?.name || 'Unknown'
    statusBreakdown[sn] = (statusBreakdown[sn] || 0) + 1
    if (i.state?.color) statusColors[sn] = i.state.color
  })

  const statusNames = [...new Set(issues.map(i => i.state?.name || 'Unknown'))]
  const filteredIssues = statusFilter === 'all' ? issues : issues.filter(i => (i.state?.name || 'Unknown') === statusFilter)

  return (
    <div className="fixed inset-0 z-[100]">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 w-full max-w-3xl bg-bg-card border-l border-border-default shadow-2xl overflow-y-auto animate-[slideInRight_0.3s_ease-out]">
        <button onClick={onClose} className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-lg bg-bg-surface text-text-secondary hover:text-text-primary transition-colors">
          <FontAwesomeIcon icon={faTimes} />
        </button>

        <div className="p-6 space-y-6">
          {/* Profile */}
          <div className="flex items-center gap-4">
            <Avatar name={name} url={member.avatarUrl} size="lg" />
            <div>
              <h2 className="text-xl font-bold">{name}</h2>
              <div className="text-text-muted text-sm">{member.email}</div>
              <div className="text-text-secondary text-xs mt-1">
                {member.admin ? '🛡️ Admin' : '👤 Member'}
              </div>
            </div>
          </div>

          {/* Time Period Filter */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <FontAwesomeIcon icon={faCalendarDays} className="text-text-muted text-xs" />
              <span className="text-xs text-text-muted">Activity Period</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TIME_PERIODS.map(tp => (
                <button key={tp.key} onClick={() => { setPeriod(tp.key); setStatusFilter('all') }}
                  className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${period === tp.key ? 'bg-primary text-white' : 'text-text-secondary hover:text-text-primary bg-bg-surface'}`}>
                  {tp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Worked On', value: issues.length, color: 'text-primary-light' },
              { label: 'Completed', value: completed, color: 'text-status-green' },
              { label: 'In Progress', value: inProgress, color: 'text-status-yellow' },
              { label: 'Transitions', value: '—', color: 'text-status-blue' },
            ].map(s => (
              <div key={s.label} className="bg-bg-surface rounded-xl p-3 text-center">
                <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-[0.68rem] text-text-muted">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Status Bar */}
          {issues.length > 0 && (
            <div className="h-2 rounded-full overflow-hidden flex bg-bg-surface">
              {Object.entries(statusBreakdown).sort((a, b) => b[1] - a[1]).map(([sn, count]) => (
                <div key={sn} style={{ width: `${(count / issues.length * 100).toFixed(1)}%`, background: statusColors[sn] || '#6e7681' }} title={`${sn}: ${count}`} />
              ))}
            </div>
          )}

          {/* Charts */}
          <MemberCharts issues={issues} statusBreakdown={statusBreakdown} statusColors={statusColors} />

          {/* Issues Table */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <FontAwesomeIcon icon={faListCheck} className="text-text-muted" /> Issues ({issues.length})
              </h3>
              <div className="flex gap-1 flex-wrap">
                <button onClick={() => setStatusFilter('all')}
                  className={`px-2.5 py-1 text-[0.68rem] rounded-md transition-colors ${statusFilter === 'all' ? 'bg-primary text-white' : 'text-text-secondary bg-bg-surface'}`}>All</button>
                {statusNames.map(s => (
                  <button key={s} onClick={() => setStatusFilter(s)}
                    className={`px-2.5 py-1 text-[0.68rem] rounded-md transition-colors ${statusFilter === s ? 'bg-primary text-white' : 'text-text-secondary bg-bg-surface'}`}>{s}</button>
                ))}
              </div>
            </div>
            {filteredIssues.length === 0 ? (
              <div className="text-center py-8 text-text-muted text-sm">No issues found in this period</div>
            ) : (
              <div className="max-h-[400px] overflow-y-auto rounded-xl border border-border-default">
                <table className="w-full text-sm">
                  <thead className="bg-bg-surface sticky top-0">
                    <tr className="text-left text-xs text-text-muted">
                      <th className="px-3 py-2">ID</th>
                      <th className="px-3 py-2">Title</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Priority</th>
                      <th className="px-3 py-2">Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredIssues.map(issue => {
                      const pLabel = issue.priorityLabel || 'No Priority'
                      const pColor = PRIORITY_COLORS[pLabel] || '#5a6270'
                      return (
                        <tr key={issue.id} onClick={() => onIssueClick(issue.id)}
                          className="border-t border-border-default hover:bg-bg-surface cursor-pointer transition-colors">
                          <td className="px-3 py-2 text-primary-light font-semibold text-xs font-mono">{issue.identifier}</td>
                          <td className="px-3 py-2 truncate max-w-[250px]">{issue.title}</td>
                          <td className="px-3 py-2">
                            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md" style={{ background: `${issue.state?.color || '#6e7681'}22`, color: issue.state?.color || '#6e7681' }}>
                              <span className="w-1.5 h-1.5 rounded-full" style={{ background: issue.state?.color || '#6e7681' }} />
                              {issue.state?.name || 'Unknown'}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-xs" style={{ color: pColor }}>{pLabel}</td>
                          <td className="px-3 py-2 text-xs text-text-muted">{issue.updatedAt ? timeAgo(new Date(issue.updatedAt)) : '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

import type { ApiUser, Issue, ProcessedData } from './types'

export function processData(users: ApiUser[], issues: Issue[]): ProcessedData {
  // Group issues by assignee
  const issuesByUser: Record<string, Issue[]> = {}
  issues.forEach(issue => {
    const uid = issue.assignee?.id
    if (!uid) return
    if (!issuesByUser[uid]) issuesByUser[uid] = []
    issuesByUser[uid].push(issue)
  })

  // Build member data
  const memberData = users.map(user => {
    const userIssues = issuesByUser[user.id] || []
    const statusBreakdown: Record<string, number> = {}
    const statusColors: Record<string, string> = {}

    userIssues.forEach(i => {
      const name = i.state?.name || 'Unknown'
      statusBreakdown[name] = (statusBreakdown[name] || 0) + 1
      if (i.state?.color) statusColors[name] = i.state.color
    })

    return {
      ...user,
      issues: userIssues,
      issueCount: userIssues.length,
      statusBreakdown,
      statusColors
    }
  })

  // Global status distribution
  const globalStatusDist: Record<string, number> = {}
  const statusColorMap: Record<string, string> = {}
  issues.forEach(i => {
    const name = i.state?.name || 'Unknown'
    globalStatusDist[name] = (globalStatusDist[name] || 0) + 1
    if (i.state?.color) statusColorMap[name] = i.state.color
  })

  // Priority distribution
  const priorityDist: Record<string, number> = {}
  issues.forEach(i => {
    const label = i.priorityLabel || 'No Priority'
    priorityDist[label] = (priorityDist[label] || 0) + 1
  })

  // Team distribution
  const teamDist: Record<string, number> = {}
  issues.forEach(i => {
    const name = i.team?.name || 'Unassigned'
    teamDist[name] = (teamDist[name] || 0) + 1
  })

  return { memberData, globalStatusDist, statusColorMap, priorityDist, teamDist }
}

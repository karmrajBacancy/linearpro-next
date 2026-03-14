import type { Issue, ApiUser, Team, WorkflowState, Viewer, Organization } from './types'
import { mapJiraPriority, mapJiraPriorityLabel, mapStatusCategory, mapStatusCategoryColor, extractTextFromADF } from './jira-mappers'

export class JiraApiClient {
  private domain: string
  private email: string
  private token: string

  constructor(domain: string, email: string, token: string) {
    this.domain = domain
    this.email = email
    this.token = token
  }

  async request(endpoint: string, options: { method?: string; body?: any } = {}): Promise<any> {
    const url = `https://${this.domain}${endpoint}`
    const auth = Buffer.from(`${this.email}:${this.token}`).toString('base64')

    const res = await fetch(url, {
      method: options.method || 'GET',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`JIRA API error: ${res.status} ${res.statusText}${text ? ' — ' + text.substring(0, 200) : ''}`)
    }

    return res.json()
  }

  async testConnection(): Promise<{ viewer: Viewer; organization: Organization }> {
    const [myself, serverInfo] = await Promise.all([
      this.request('/rest/api/3/myself'),
      this.request('/rest/api/3/serverInfo')
    ])

    return {
      viewer: { id: myself.accountId, name: myself.displayName, email: myself.emailAddress || '' },
      organization: { id: serverInfo.baseUrl || this.domain, name: serverInfo.serverTitle || this.domain }
    }
  }

  async getUsers(): Promise<ApiUser[]> {
    let allUsers: ApiUser[] = []
    let startAt = 0
    let hasMore = true

    while (hasMore) {
      const data = await this.request(`/rest/api/3/users/search?startAt=${startAt}&maxResults=100`)
      const batch = data.filter((u: any) => u.active && u.accountType === 'atlassian')
      allUsers = allUsers.concat(batch.map((u: any) => ({
        id: u.accountId,
        name: u.displayName,
        displayName: u.displayName,
        email: u.emailAddress || '',
        avatarUrl: u.avatarUrls?.['48x48'] || u.avatarUrls?.['32x32'] || null,
        active: true,
        admin: false
      })))

      if (data.length < 100) {
        hasMore = false
      } else {
        startAt += 100
      }
    }

    return allUsers
  }

  async getIssues(onProgress?: (count: number) => void): Promise<Issue[]> {
    let allIssues: Issue[] = []
    let startAt = 0
    let hasMore = true

    while (hasMore) {
      const data = await this.request('/rest/api/3/search', {
        method: 'POST',
        body: {
          jql: 'ORDER BY updated DESC',
          startAt,
          maxResults: 100,
          fields: ['summary', 'status', 'priority', 'assignee', 'project', 'created', 'updated', 'resolutiondate', 'issuetype', 'labels']
        }
      })

      const normalized = (data.issues || []).map((issue: any) => {
        const fields = issue.fields
        const statusCatKey = fields.status?.statusCategory?.key || 'undefined'
        const stateType = mapStatusCategory(statusCatKey)
        const priorityName = fields.priority?.name || ''

        return {
          id: issue.id,
          identifier: issue.key,
          title: fields.summary || '',
          priority: mapJiraPriority(priorityName),
          priorityLabel: mapJiraPriorityLabel(priorityName),
          assignee: fields.assignee ? { id: fields.assignee.accountId, name: fields.assignee.displayName } : null,
          state: {
            id: fields.status?.id || '',
            name: fields.status?.name || 'Unknown',
            color: mapStatusCategoryColor(statusCatKey),
            type: stateType
          },
          team: fields.project ? { id: fields.project.id, name: fields.project.name, key: fields.project.key } : null,
          createdAt: fields.created,
          updatedAt: fields.updated,
          completedAt: stateType === 'completed' ? (fields.resolutiondate || fields.updated) : null,
          startedAt: stateType === 'started' ? fields.updated : null,
          canceledAt: null,
          url: `https://${this.domain}/browse/${issue.key}`
        }
      })

      allIssues = allIssues.concat(normalized)
      onProgress?.(allIssues.length)

      if (startAt + data.issues.length >= data.total) {
        hasMore = false
      } else {
        startAt += 100
      }
    }

    return allIssues
  }

  async getTeams(): Promise<Team[]> {
    const data = await this.request('/rest/api/3/project/search?maxResults=100')
    return (data.values || []).map((p: any) => ({ id: p.id, name: p.name, key: p.key }))
  }

  async getWorkflowStates(): Promise<WorkflowState[]> {
    const data = await this.request('/rest/api/3/status')
    return (Array.isArray(data) ? data : []).map((s: any) => {
      const catKey = s.statusCategory?.key || 'undefined'
      return {
        id: s.id,
        name: s.name,
        color: mapStatusCategoryColor(catKey),
        type: mapStatusCategory(catKey),
        position: 0,
        team: null
      }
    })
  }

  async getIssueDetail(issueId: string): Promise<Issue> {
    const data = await this.request(`/rest/api/3/issue/${issueId}?expand=changelog&fields=summary,description,status,priority,assignee,project,created,updated,resolutiondate,comment,labels,issuetype,parent,subtasks`)
    const fields = data.fields
    const statusCatKey = fields.status?.statusCategory?.key || 'undefined'
    const stateType = mapStatusCategory(statusCatKey)
    const priorityName = fields.priority?.name || ''

    const comments = (fields.comment?.comments || []).map((c: any) => ({
      id: c.id,
      body: extractTextFromADF(c.body),
      createdAt: c.created,
      user: c.author ? { id: c.author.accountId, name: c.author.displayName, displayName: c.author.displayName, avatarUrl: c.author.avatarUrls?.['48x48'] || null } : null
    }))

    const historyNodes: any[] = []
    if (data.changelog?.histories) {
      data.changelog.histories.forEach((h: any) => {
        (h.items || []).forEach((item: any) => {
          if (item.field === 'status') {
            historyNodes.push({
              id: h.id,
              createdAt: h.created,
              fromState: { name: item.fromString || '—', color: '#6e7681' },
              toState: { name: item.toString || '—', color: '#6e7681' },
              actor: h.author ? { name: h.author.displayName } : { name: 'System' }
            })
          }
        })
      })
    }

    const children = (fields.subtasks || []).map((sub: any) => ({
      id: sub.id,
      identifier: sub.key,
      title: sub.fields?.summary || '',
      state: {
        id: '',
        name: sub.fields?.status?.name || 'Unknown',
        color: mapStatusCategoryColor(sub.fields?.status?.statusCategory?.key || 'undefined'),
        type: mapStatusCategory(sub.fields?.status?.statusCategory?.key || 'undefined')
      }
    }))

    return {
      id: data.id,
      identifier: data.key,
      title: fields.summary || '',
      description: extractTextFromADF(fields.description),
      priority: mapJiraPriority(priorityName),
      priorityLabel: mapJiraPriorityLabel(priorityName),
      estimate: null,
      url: `https://${this.domain}/browse/${data.key}`,
      assignee: fields.assignee ? {
        id: fields.assignee.accountId,
        name: fields.assignee.displayName,
        displayName: fields.assignee.displayName,
        email: fields.assignee.emailAddress || '',
        avatarUrl: fields.assignee.avatarUrls?.['48x48'] || null
      } : null,
      state: {
        id: fields.status?.id || '',
        name: fields.status?.name || 'Unknown',
        color: mapStatusCategoryColor(statusCatKey),
        type: stateType
      },
      team: fields.project ? { id: fields.project.id, name: fields.project.name, key: fields.project.key } : null,
      labels: { nodes: (fields.labels || []).map((l: string) => ({ id: l, name: l, color: '#5E6AD2' })) },
      comments: { nodes: comments },
      history: { nodes: historyNodes },
      createdAt: fields.created,
      updatedAt: fields.updated,
      completedAt: stateType === 'completed' ? (fields.resolutiondate || fields.updated) : null,
      startedAt: stateType === 'started' ? fields.updated : null,
      cycle: null,
      project: null,
      parent: fields.parent ? { id: fields.parent.id, identifier: fields.parent.key, title: fields.parent.fields?.summary || '' } : null,
      children: { nodes: children }
    }
  }

  async getUserActivity(_userId: string): Promise<any[]> {
    return []
  }
}

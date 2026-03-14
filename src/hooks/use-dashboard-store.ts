import { create } from 'zustand'
import type { ApiUser, Issue, Team, WorkflowState, MemberData, Viewer, Organization } from '@/lib/types'
import { processData } from '@/lib/data-processing'

interface DashboardStore {
  provider: 'linear' | 'jira'
  viewer: Viewer | null
  organization: Organization | null
  users: ApiUser[]
  issues: Issue[]
  teams: Team[]
  workflowStates: WorkflowState[]
  memberData: MemberData[]
  globalStatusDist: Record<string, number>
  statusColorMap: Record<string, string>
  priorityDist: Record<string, number>
  teamDist: Record<string, number>
  sortBy: 'issues' | 'name'
  isLoading: boolean
  loadingText: string
  activeProjectId: string | null

  setSortBy: (sort: 'issues' | 'name') => void
  setLoading: (loading: boolean, text?: string) => void
  loadProject: (projectId: string) => Promise<void>
  reset: () => void
}

const initialState = {
  provider: 'linear' as const,
  viewer: null,
  organization: null,
  users: [],
  issues: [],
  teams: [],
  workflowStates: [],
  memberData: [],
  globalStatusDist: {},
  statusColorMap: {},
  priorityDist: {},
  teamDist: {},
  sortBy: 'issues' as const,
  isLoading: false,
  loadingText: '',
  activeProjectId: null,
}

export const useDashboardStore = create<DashboardStore>((set, get) => ({
  ...initialState,

  setSortBy: (sort) => set({ sortBy: sort }),

  setLoading: (loading, text) => set({ isLoading: loading, loadingText: text || '' }),

  loadProject: async (projectId: string) => {
    set({ isLoading: true, loadingText: 'Connecting...', activeProjectId: projectId })

    try {
      // Fetch project details
      const projectRes = await fetch(`/api/projects/${projectId}`)
      if (!projectRes.ok) throw new Error('Failed to load project')
      const project = await projectRes.json()

      set({ provider: project.provider })

      // Test connection
      const testEndpoint = project.provider === 'linear' ? '/api/linear/test' : '/api/jira/test'
      const testRes = await fetch(testEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId })
      })
      if (!testRes.ok) {
        const err = await testRes.json()
        throw new Error(err.error || 'Connection failed')
      }
      const connData = await testRes.json()
      set({ viewer: connData.viewer, organization: connData.organization })

      // Load all data based on provider
      set({ loadingText: 'Fetching teams...' })

      if (project.provider === 'linear') {
        // Linear: use GraphQL queries through proxy
        const [teamsData, workflowData] = await Promise.all([
          fetch('/api/linear/query', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              projectId,
              query: 'query { teams(first: 50) { nodes { id name key } } }'
            })
          }).then(r => r.json()),
          fetch('/api/linear/query', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              projectId,
              query: 'query { workflowStates(first: 100) { nodes { id name color type position team { id name } } } }'
            })
          }).then(r => r.json())
        ])

        set({
          teams: teamsData.teams?.nodes || [],
          workflowStates: workflowData.workflowStates?.nodes || []
        })

        // Fetch users
        set({ loadingText: 'Fetching users...' })
        let allUsers: any[] = []
        let cursor: string | null = null
        let hasNext = true
        while (hasNext) {
          const data: any = await fetch('/api/linear/query', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              projectId,
              query: `query($after: String) { users(first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { id name displayName email avatarUrl active admin } } }`,
              variables: { after: cursor }
            })
          }).then(r => r.json())
          allUsers = allUsers.concat(data.users?.nodes || [])
          hasNext = data.users?.pageInfo?.hasNextPage || false
          cursor = data.users?.pageInfo?.endCursor || null
        }
        const activeUsers = allUsers.filter((u: any) => u.active)
        set({ users: activeUsers })

        // Fetch issues
        set({ loadingText: 'Fetching issues...' })
        let allIssues: any[] = []
        cursor = null
        hasNext = true
        while (hasNext) {
          const data: any = await fetch('/api/linear/query', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              projectId,
              query: `query($after: String) { issues(first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { id identifier title priority priorityLabel assignee { id name } state { id name color type } team { id name key } createdAt updatedAt completedAt startedAt canceledAt } } }`,
              variables: { after: cursor }
            })
          }).then(r => r.json())
          allIssues = allIssues.concat(data.issues?.nodes || [])
          hasNext = data.issues?.pageInfo?.hasNextPage || false
          cursor = data.issues?.pageInfo?.endCursor || null
          set({ loadingText: `Fetching issues... (${allIssues.length})` })
        }
        set({ issues: allIssues })

        // Process data
        const processed = processData(activeUsers, allIssues)
        set({ ...processed, isLoading: false, loadingText: '' })

      } else {
        // JIRA: use REST proxy
        // Fetch teams + workflow states
        const [teamsData, statesData] = await Promise.all([
          fetch('/api/jira/request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ projectId, endpoint: '/rest/api/3/project/search?maxResults=100' })
          }).then(r => r.json()),
          fetch('/api/jira/request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ projectId, endpoint: '/rest/api/3/status' })
          }).then(r => r.json())
        ])

        // Process teams
        const teams = (teamsData.values || []).map((p: any) => ({ id: p.id, name: p.name, key: p.key }))

        // Process workflow states
        const mapStatusCategory = (key: string) => ({ 'new': 'unstarted', 'indeterminate': 'started', 'done': 'completed', 'undefined': 'triage' }[key] || 'triage')
        const mapStatusColor = (key: string) => ({ 'new': '#6e7681', 'indeterminate': '#d29922', 'done': '#3fb950', 'undefined': '#8b949e' }[key] || '#8b949e')
        const workflowStates = (Array.isArray(statesData) ? statesData : []).map((s: any) => {
          const catKey = s.statusCategory?.key || 'undefined'
          return { id: s.id, name: s.name, color: mapStatusColor(catKey), type: mapStatusCategory(catKey), position: 0, team: null }
        })

        set({ teams, workflowStates })

        // Fetch users
        set({ loadingText: 'Fetching users...' })
        let allUsers: any[] = []
        let startAt = 0
        let hasMore = true
        while (hasMore) {
          const data: any = await fetch('/api/jira/request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ projectId, endpoint: `/rest/api/3/users/search?startAt=${startAt}&maxResults=100` })
          }).then(r => r.json())
          const batch = (Array.isArray(data) ? data : []).filter((u: any) => u.active && u.accountType === 'atlassian')
          allUsers = allUsers.concat(batch.map((u: any) => ({
            id: u.accountId, name: u.displayName, displayName: u.displayName,
            email: u.emailAddress || '', avatarUrl: u.avatarUrls?.['48x48'] || null, active: true, admin: false
          })))
          hasMore = (Array.isArray(data) ? data : []).length >= 100
          startAt += 100
        }
        set({ users: allUsers })

        // Fetch issues
        set({ loadingText: 'Fetching issues...' })
        let allIssues: any[] = []
        startAt = 0
        hasMore = true
        const mapPriority = (name: string) => ({ 'Highest': 1, 'High': 2, 'Medium': 3, 'Low': 4, 'Lowest': 4 }[name] || 0)
        const mapPriorityLabel = (name: string) => ({ 'Highest': 'Urgent', 'High': 'High', 'Medium': 'Medium', 'Low': 'Low', 'Lowest': 'Low' }[name] || 'No Priority')

        while (hasMore) {
          const data: any = await fetch('/api/jira/request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              projectId,
              endpoint: '/rest/api/3/search',
              method: 'POST',
              requestBody: {
                jql: 'ORDER BY updated DESC', startAt, maxResults: 100,
                fields: ['summary', 'status', 'priority', 'assignee', 'project', 'created', 'updated', 'resolutiondate', 'issuetype', 'labels']
              }
            })
          }).then(r => r.json())

          const normalized = (data.issues || []).map((issue: any) => {
            const fields = issue.fields
            const statusCatKey = fields.status?.statusCategory?.key || 'undefined'
            const stateType = mapStatusCategory(statusCatKey)
            const priorityName = fields.priority?.name || ''
            return {
              id: issue.id, identifier: issue.key, title: fields.summary || '',
              priority: mapPriority(priorityName), priorityLabel: mapPriorityLabel(priorityName),
              assignee: fields.assignee ? { id: fields.assignee.accountId, name: fields.assignee.displayName } : null,
              state: { id: fields.status?.id || '', name: fields.status?.name || 'Unknown', color: mapStatusColor(statusCatKey), type: stateType },
              team: fields.project ? { id: fields.project.id, name: fields.project.name, key: fields.project.key } : null,
              createdAt: fields.created, updatedAt: fields.updated,
              completedAt: stateType === 'completed' ? (fields.resolutiondate || fields.updated) : null,
              startedAt: stateType === 'started' ? fields.updated : null, canceledAt: null
            }
          })
          allIssues = allIssues.concat(normalized)
          set({ loadingText: `Fetching issues... (${allIssues.length})` })
          if (startAt + (data.issues?.length || 0) >= (data.total || 0)) { hasMore = false } else { startAt += 100 }
        }
        set({ issues: allIssues })

        const processed = processData(allUsers, allIssues)
        set({ ...processed, isLoading: false, loadingText: '' })
      }
    } catch (err: any) {
      set({ isLoading: false, loadingText: '' })
      throw err
    }
  },

  reset: () => set(initialState),
}))

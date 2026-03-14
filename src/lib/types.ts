export interface Viewer {
  id: string
  name: string
  email: string
}

export interface Organization {
  id: string
  name: string
}

export interface ApiUser {
  id: string
  name: string
  displayName?: string
  email: string
  avatarUrl: string | null
  active: boolean
  admin: boolean
}

export interface IssueState {
  id: string
  name: string
  color: string
  type: string // 'triage' | 'unstarted' | 'started' | 'completed' | 'cancelled'
}

export interface Team {
  id: string
  name: string
  key: string
}

export interface Issue {
  id: string
  identifier: string
  title: string
  description?: string
  priority: number
  priorityLabel: string
  estimate?: number | null
  url?: string
  assignee: { id: string; name: string; displayName?: string; email?: string; avatarUrl?: string | null } | null
  state: IssueState | null
  team: Team | null
  labels?: { nodes: { id: string; name: string; color: string }[] }
  comments?: { nodes: Comment[] }
  history?: { nodes: HistoryEntry[] }
  createdAt: string
  updatedAt: string
  completedAt: string | null
  startedAt: string | null
  canceledAt?: string | null
  cycle?: { id: string; name: string; number: number } | null
  project?: { id: string; name: string } | null
  parent?: { id: string; identifier: string; title: string } | null
  children?: { nodes: { id: string; identifier: string; title: string; state: IssueState }[] }
}

export interface Comment {
  id: string
  body: string
  createdAt: string
  user: { id: string; name: string; displayName?: string; avatarUrl?: string | null } | null
}

export interface HistoryEntry {
  id: string
  createdAt: string
  issue?: { id: string; identifier: string; title: string }
  fromState?: { name: string; color: string } | null
  toState?: { name: string; color: string } | null
  actor?: { name: string } | null
  addedLabels?: { id: string; name: string }[]
  removedLabels?: { id: string; name: string }[]
}

export interface WorkflowState {
  id: string
  name: string
  color: string
  type: string
  position: number
  team: { id: string; name: string } | null
}

export interface MemberData extends ApiUser {
  issues: Issue[]
  issueCount: number
  statusBreakdown: Record<string, number>
  statusColors: Record<string, string>
}

export interface Project {
  id: string
  user_id: string
  name: string
  description: string
  provider: 'linear' | 'jira'
  credentials: LinearCredentials | JiraCredentials
  created_at: string
  updated_at: string
}

export interface LinearCredentials {
  apiKey: string
}

export interface JiraCredentials {
  jiraDomain: string
  jiraEmail: string
  jiraToken: string
  jiraProxyUrl?: string | null
}

export interface ProcessedData {
  memberData: MemberData[]
  globalStatusDist: Record<string, number>
  statusColorMap: Record<string, string>
  priorityDist: Record<string, number>
  teamDist: Record<string, number>
}

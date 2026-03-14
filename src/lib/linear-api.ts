import type { Issue, ApiUser, Team, WorkflowState, Viewer, Organization } from './types'

export class LinearApiClient {
  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async query(graphql: string, variables: Record<string, any> = {}): Promise<any> {
    const res = await fetch('https://api.linear.app/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': this.apiKey
      },
      body: JSON.stringify({ query: graphql, variables })
    })

    if (!res.ok) {
      throw new Error(`API error: ${res.status} ${res.statusText}`)
    }

    const json = await res.json()
    if (json.errors) {
      throw new Error(json.errors[0].message)
    }
    return json.data
  }

  async testConnection(): Promise<{ viewer: Viewer; organization: Organization }> {
    const data = await this.query(`
      query {
        viewer { id name email }
        organization { id name }
      }
    `)
    return { viewer: data.viewer, organization: data.organization }
  }

  async getUsers(): Promise<ApiUser[]> {
    let allUsers: any[] = []
    let cursor: string | null = null
    let hasNext = true

    while (hasNext) {
      const data = await this.query(`
        query($after: String) {
          users(first: 100, after: $after) {
            pageInfo { hasNextPage endCursor }
            nodes { id name displayName email avatarUrl active admin }
          }
        }
      `, { after: cursor })

      allUsers = allUsers.concat(data.users.nodes)
      hasNext = data.users.pageInfo.hasNextPage
      cursor = data.users.pageInfo.endCursor
    }

    return allUsers.filter((u: any) => u.active)
  }

  async getIssues(onProgress?: (count: number) => void): Promise<Issue[]> {
    let allIssues: any[] = []
    let cursor: string | null = null
    let hasNext = true

    while (hasNext) {
      const data = await this.query(`
        query($after: String) {
          issues(first: 100, after: $after) {
            pageInfo { hasNextPage endCursor }
            nodes {
              id identifier title priority priorityLabel
              assignee { id name }
              state { id name color type }
              team { id name key }
              createdAt updatedAt completedAt startedAt canceledAt
            }
          }
        }
      `, { after: cursor })

      allIssues = allIssues.concat(data.issues.nodes)
      hasNext = data.issues.pageInfo.hasNextPage
      cursor = data.issues.pageInfo.endCursor
      onProgress?.(allIssues.length)
    }

    return allIssues
  }

  async getTeams(): Promise<Team[]> {
    const data = await this.query(`
      query {
        teams(first: 50) {
          nodes { id name key }
        }
      }
    `)
    return data.teams.nodes
  }

  async getWorkflowStates(): Promise<WorkflowState[]> {
    const data = await this.query(`
      query {
        workflowStates(first: 100) {
          nodes { id name color type position team { id name } }
        }
      }
    `)
    return data.workflowStates.nodes
  }

  async getIssueDetail(issueId: string): Promise<Issue> {
    const data = await this.query(`
      query($id: String!) {
        issue(id: $id) {
          id identifier title description priority priorityLabel
          estimate url
          assignee { id name displayName email avatarUrl }
          state { id name color type }
          team { id name key }
          labels { nodes { id name color } }
          comments { nodes { id body createdAt user { id name displayName avatarUrl } } }
          history(first: 15) { nodes { id createdAt fromState { name color } toState { name color } actor { name } } }
          createdAt updatedAt completedAt startedAt
          cycle { id name number }
          project { id name }
          parent { id identifier title }
          children { nodes { id identifier title state { name color type } } }
        }
      }
    `, { id: issueId })
    return data.issue
  }

  async getUserActivity(userId: string): Promise<any[]> {
    let allHistory: any[] = []
    let cursor: string | null = null
    let hasNext = true
    let pages = 0

    while (hasNext && pages < 3) {
      const data = await this.query(`
        query($userId: ID, $after: String) {
          issueHistory(first: 100, after: $after, filter: { actor: { id: { eq: $userId } } }) {
            pageInfo { hasNextPage endCursor }
            nodes {
              id createdAt
              issue { id identifier title }
              fromState { name color }
              toState { name color }
              addedLabels { id name }
              removedLabels { id name }
            }
          }
        }
      `, { userId, after: cursor })

      allHistory = allHistory.concat(data.issueHistory.nodes)
      hasNext = data.issueHistory.pageInfo.hasNextPage
      cursor = data.issueHistory.pageInfo.endCursor
      pages++
    }
    return allHistory
  }
}

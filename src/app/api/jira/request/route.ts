import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { JiraApiClient } from '@/lib/jira-api'
import type { JiraCredentials } from '@/lib/types'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { projectId, endpoint, method, requestBody } = body

  const { data: project, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single()

  if (error || !project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  if (project.provider !== 'jira') return NextResponse.json({ error: 'Not a JIRA project' }, { status: 400 })

  const creds = project.credentials as JiraCredentials
  const client = new JiraApiClient(creds.jiraDomain, creds.jiraEmail, creds.jiraToken)

  try {
    const data = await client.request(endpoint, { method, body: requestBody })
    return NextResponse.json(data)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

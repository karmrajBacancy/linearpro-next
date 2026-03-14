import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { JiraApiClient } from '@/lib/jira-api'
import type { JiraCredentials } from '@/lib/types'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()

  let creds: JiraCredentials
  if (body.projectId) {
    const { data: project } = await supabase.from('projects').select('*').eq('id', body.projectId).eq('user_id', user.id).single()
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    creds = project.credentials as JiraCredentials
  } else if (body.jiraDomain && body.jiraEmail && body.jiraToken) {
    creds = { jiraDomain: body.jiraDomain, jiraEmail: body.jiraEmail, jiraToken: body.jiraToken }
  } else {
    return NextResponse.json({ error: 'Missing credentials' }, { status: 400 })
  }

  const client = new JiraApiClient(creds.jiraDomain, creds.jiraEmail, creds.jiraToken)
  try {
    const result = await client.testConnection()
    return NextResponse.json(result)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

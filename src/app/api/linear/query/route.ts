import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { LinearApiClient } from '@/lib/linear-api'
import type { LinearCredentials } from '@/lib/types'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { projectId, query, variables } = body

  // Fetch project to get credentials
  const { data: project, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single()

  if (error || !project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  if (project.provider !== 'linear') return NextResponse.json({ error: 'Not a Linear project' }, { status: 400 })

  const credentials = project.credentials as LinearCredentials
  const client = new LinearApiClient(credentials.apiKey)

  try {
    const data = await client.query(query, variables || {})
    return NextResponse.json(data)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

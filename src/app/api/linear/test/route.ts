import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { LinearApiClient } from '@/lib/linear-api'
import type { LinearCredentials } from '@/lib/types'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()

  let apiKey: string
  if (body.projectId) {
    const { data: project } = await supabase.from('projects').select('*').eq('id', body.projectId).eq('user_id', user.id).single()
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    apiKey = (project.credentials as LinearCredentials).apiKey
  } else if (body.apiKey) {
    apiKey = body.apiKey
  } else {
    return NextResponse.json({ error: 'Missing projectId or apiKey' }, { status: 400 })
  }

  const client = new LinearApiClient(apiKey)
  try {
    const result = await client.testConnection()
    return NextResponse.json(result)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AppProviders } from '@/components/providers/app-providers'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return <AppProviders>{children}</AppProviders>
}

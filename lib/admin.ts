import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export type AdminMember = {
  user_id: string
  email: string
  full_name: string | null
  role: 'admin' | 'coordinator' | 'editor'
  is_active: boolean
}

/** Returns the verified MEDYORA team member for the current session, or null. */
export async function getAdminMember(): Promise<AdminMember | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const admin = createAdminClient()
  const { data, error } = await admin
    .from('admin_users')
    .select('user_id, email, full_name, role, is_active')
    .eq('user_id', user.id)
    .maybeSingle()

  if (error || !data || !data.is_active) return null
  return data as AdminMember
}

/** Guards admin pages and server actions. Redirects unauthenticated users. */
export async function requireAdmin(): Promise<AdminMember> {
  const member = await getAdminMember()
  if (!member) redirect('/admin/login')
  return member
}

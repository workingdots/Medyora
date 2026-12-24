import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/** Exchanges a Supabase auth code for a session (email links, OAuth, magic links). */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const next = url.searchParams.get('next')
  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : '/admin'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(new URL(safeNext, url.origin))
    }
  }

  return NextResponse.redirect(new URL('/admin/login', url.origin))
}

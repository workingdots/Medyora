import Link from 'next/link'
import { notFound } from 'next/navigation'
import { updateSpecialtyAction } from '@/app/admin/actions'
import { AdminNotice, AdminPageHeader, Panel } from '@/components/admin/ui'
import { SpecialtyFormFields } from '@/components/admin/specialty-form-fields'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Specialty } from '@/lib/types'

export default async function AdminEditSpecialtyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ saved?: string; error?: string }>
}) {
  const [{ id }, notice] = await Promise.all([params, searchParams])
  const admin = createAdminClient()
  const { data, error } = await admin.from('specialties').select('*').eq('id', id).maybeSingle()
  if (error || !data) notFound()
  const specialty = data as Specialty

  return (
    <>
      <AdminPageHeader
        title={specialty.name}
        description="Edit the public specialty page content and visibility."
        action={{ href: `/specialties/${specialty.slug}`, label: 'View public page' }}
      />
      <AdminNotice saved={notice.saved} error={notice.error} />

      <form action={updateSpecialtyAction}>
        <input type="hidden" name="id" value={specialty.id} />
        <Panel title="Specialty details">
          <SpecialtyFormFields specialty={specialty} />
          <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
            <Link href="/admin/specialties" className="text-sm text-muted-foreground underline-offset-4 hover:text-gold hover:underline">
              Back to specialties
            </Link>
            <button type="submit" className="inline-flex h-11 items-center bg-primary px-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90">
              Save specialty
            </button>
          </div>
        </Panel>
      </form>
    </>
  )
}

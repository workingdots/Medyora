import Link from 'next/link'
import { createSpecialtyAction } from '@/app/admin/actions'
import { AdminNotice, AdminPageHeader, Panel } from '@/components/admin/ui'
import { SpecialtyFormFields } from '@/components/admin/specialty-form-fields'

export default async function AdminNewSpecialtyPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>
}) {
  const params = await searchParams

  return (
    <>
      <AdminPageHeader title="Add a specialty" description="Create a new department or service page in the public directory." />
      <AdminNotice saved={params.saved} error={params.error} />

      <form action={createSpecialtyAction}>
        <Panel title="Specialty details">
          <SpecialtyFormFields />
          <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
            <Link href="/admin/specialties" className="text-sm text-muted-foreground underline-offset-4 hover:text-gold hover:underline">
              Cancel
            </Link>
            <button type="submit" className="inline-flex h-11 items-center bg-primary px-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90">
              Create specialty
            </button>
          </div>
        </Panel>
      </form>
    </>
  )
}

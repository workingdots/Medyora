import Link from 'next/link'
import { createDoctorAction } from '@/app/admin/actions'
import { DoctorFormFields } from '@/components/admin/doctor-form-fields'
import { AdminNotice, AdminPageHeader, Panel } from '@/components/admin/ui'

export default async function AdminNewDoctorPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>
}) {
  const params = await searchParams

  return (
    <>
      <AdminPageHeader
        title="Add a doctor"
        description="New profiles start as drafts. Publish a profile only after the details and photograph have been verified."
      />
      <AdminNotice saved={params.saved} error={params.error} />

      <form action={createDoctorAction}>
        <Panel title="Profile details">
          <DoctorFormFields />
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <Link href="/admin/doctors" className="text-sm text-muted-foreground underline-offset-4 hover:text-gold hover:underline">
              Cancel
            </Link>
            <button
              type="submit"
              className="inline-flex h-11 items-center bg-primary px-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Create draft profile
            </button>
          </div>
        </Panel>
      </form>
    </>
  )
}

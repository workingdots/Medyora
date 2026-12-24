import Link from 'next/link'
import { AdminNotice, AdminPageHeader } from '@/components/admin/ui'
import { RequestCard, type PatientSummary } from '@/components/admin/request-card'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { createAdminClient } from '@/lib/supabase/admin'
import { QUOTATION_STATUSES, QUOTATION_STATUS_LABEL, type QuotationStatus } from '@/lib/types'

type Row = {
  id: string
  reference: string
  status: QuotationStatus
  created_at: string
  selected_services: string[]
  notes: string | null
  admin_notes: string | null
  patients: PatientSummary | null
  service_packages: { name: string } | null
}

export default async function AdminQuotationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; saved?: string; error?: string }>
}) {
  const params = await searchParams
  const statusFilter = QUOTATION_STATUSES.includes(params.status as QuotationStatus)
    ? (params.status as QuotationStatus)
    : ''
  const admin = createAdminClient()

  let query = admin
    .from('quotation_requests')
    .select('id, reference, status, created_at, selected_services, notes, admin_notes, patients(full_name,email,whatsapp,country,age,gender), service_packages(name)')
    .order('created_at', { ascending: false })
    .limit(50)
  if (statusFilter) query = query.eq('status', statusFilter)

  const { data, error } = await query
  if (error) console.error('[v0] admin quotations failed:', error.message)
  const rows = (data ?? []) as unknown as Row[]
  const redirectTo = `/admin/quotations${statusFilter ? `?status=${statusFilter}` : ''}`

  return (
    <>
      <AdminPageHeader
        title="Customised quotations"
        description="Requests for MEDYORA service package quotations and individual services. Prepare the quotation and respond using the patient's preferred channel."
      />
      <AdminNotice saved={params.saved} error={params.error} />

      <nav aria-label="Filter quotations by status" className="flex flex-wrap gap-2">
        <Link
          href="/admin/quotations"
          className={`inline-flex h-9 items-center border px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${!statusFilter ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-gold'}`}
        >
          All
        </Link>
        {QUOTATION_STATUSES.map((status) => (
          <Link
            key={status}
            href={`/admin/quotations?status=${status}`}
            className={`inline-flex h-9 items-center border px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${statusFilter === status ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-gold'}`}
          >
            {QUOTATION_STATUS_LABEL[status]}
          </Link>
        ))}
      </nav>

      <Stagger className="space-y-5" stagger={0.06}>
        {rows.map((row) => (
          <StaggerItem key={row.id}>
          <RequestCard
            kind="quotation"
            id={row.id}
            reference={row.reference}
            createdAt={row.created_at}
            status={row.status}
            statusLabel={QUOTATION_STATUS_LABEL[row.status] ?? row.status}
            statusOptions={QUOTATION_STATUSES.map((status) => ({ value: status, label: QUOTATION_STATUS_LABEL[status] }))}
            patient={row.patients}
            rows={[
              { label: 'Package selected', value: row.service_packages?.name ? `${row.service_packages.name} package` : 'No package selected' },
              { label: 'Individual services', value: row.selected_services.length ? `${row.selected_services.length} selected` : 'None' },
            ]}
            message={{ label: 'Additional context from patient', text: row.notes }}
            extra={
              row.selected_services.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {row.selected_services.map((item) => (
                    <li key={item} className="border border-border bg-secondary px-2.5 py-1 text-xs text-foreground">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : undefined
            }
            adminNotes={row.admin_notes}
            redirectTo={redirectTo}
          />
          </StaggerItem>
        ))}
        {rows.length === 0 && (
          <p className="border border-dashed border-border bg-background p-10 text-center text-sm text-muted-foreground">
            No quotation requests match this view.
          </p>
        )}
      </Stagger>
    </>
  )
}

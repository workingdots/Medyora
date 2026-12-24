import Link from 'next/link'
import { AdminNotice, AdminPageHeader } from '@/components/admin/ui'
import { RequestCard, type PatientSummary } from '@/components/admin/request-card'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { createAdminClient } from '@/lib/supabase/admin'
import { ENQUIRY_STATUSES, ENQUIRY_STATUS_LABEL, type EnquiryStatus } from '@/lib/types'

type Row = {
  id: string
  reference: string
  status: EnquiryStatus
  created_at: string
  treatment_enquiry: string
  travel_assistance: string[]
  preferred_contact_method: string
  admin_notes: string | null
  patients: PatientSummary | null
  specialties: { name: string } | null
  doctors: { full_name: string } | null
}

const CONTACT_LABEL: Record<string, string> = {
  whatsapp: 'WhatsApp',
  email: 'Email',
  phone: 'Phone call',
}

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; saved?: string; error?: string }>
}) {
  const params = await searchParams
  const statusFilter = ENQUIRY_STATUSES.includes(params.status as EnquiryStatus)
    ? (params.status as EnquiryStatus)
    : ''
  const admin = createAdminClient()

  let query = admin
    .from('patient_enquiries')
    .select('id, reference, status, created_at, treatment_enquiry, travel_assistance, preferred_contact_method, admin_notes, patients(full_name,email,whatsapp,country,age,gender), specialties(name), doctors(full_name)')
    .order('created_at', { ascending: false })
    .limit(50)
  if (statusFilter) query = query.eq('status', statusFilter)

  const { data, error } = await query
  if (error) console.error('[v0] admin enquiries failed:', error.message)
  const rows = (data ?? []) as unknown as Row[]
  const redirectTo = `/admin/enquiries${statusFilter ? `?status=${statusFilter}` : ''}`

  return (
    <>
      <AdminPageHeader
        title="Patient enquiries"
        description="International patient enquiries received through the contact page, with travel assistance requirements and preferred contact method."
      />
      <AdminNotice saved={params.saved} error={params.error} />

      <nav aria-label="Filter enquiries by status" className="flex flex-wrap gap-2">
        <Link
          href="/admin/enquiries"
          className={`inline-flex h-9 items-center border px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${!statusFilter ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-gold'}`}
        >
          All
        </Link>
        {ENQUIRY_STATUSES.map((status) => (
          <Link
            key={status}
            href={`/admin/enquiries?status=${status}`}
            className={`inline-flex h-9 items-center border px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${statusFilter === status ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-gold'}`}
          >
            {ENQUIRY_STATUS_LABEL[status]}
          </Link>
        ))}
      </nav>

      <Stagger className="space-y-5" stagger={0.06}>
        {rows.map((row) => (
          <StaggerItem key={row.id}>
          <RequestCard
            kind="enquiry"
            id={row.id}
            reference={row.reference}
            createdAt={row.created_at}
            status={row.status}
            statusLabel={ENQUIRY_STATUS_LABEL[row.status] ?? row.status}
            statusOptions={ENQUIRY_STATUSES.map((status) => ({ value: status, label: ENQUIRY_STATUS_LABEL[status] }))}
            patient={row.patients}
            rows={[
              { label: 'Specialty of interest', value: row.specialties?.name ?? 'Not specified' },
              { label: 'Doctor of interest', value: row.doctors?.full_name ?? 'None specified' },
              { label: 'Preferred contact method', value: CONTACT_LABEL[row.preferred_contact_method] ?? row.preferred_contact_method },
              { label: 'Travel assistance needed', value: row.travel_assistance.length ? `${row.travel_assistance.length} requirement(s)` : 'None selected' },
            ]}
            message={{ label: 'Treatment enquiry', text: row.treatment_enquiry }}
            extra={
              row.travel_assistance.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {row.travel_assistance.map((item) => (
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
            No patient enquiries match this view.
          </p>
        )}
      </Stagger>
    </>
  )
}

import Link from 'next/link'
import { AdminNotice, AdminPageHeader } from '@/components/admin/ui'
import { RequestCard, type PatientSummary } from '@/components/admin/request-card'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { formatPreferredDate } from '@/lib/format'
import { createAdminClient } from '@/lib/supabase/admin'
import { APPOINTMENT_STATUSES, APPOINTMENT_STATUS_LABEL, type AppointmentStatus } from '@/lib/types'

type Row = {
  id: string
  reference: string
  status: AppointmentStatus
  created_at: string
  consultation_type: string
  preferred_date: string | null
  preferred_time: string | null
  medical_enquiry: string | null
  admin_notes: string | null
  patients: PatientSummary | null
  specialties: { name: string } | null
  doctors: { full_name: string } | null
}

export default async function AdminAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; saved?: string; error?: string }>
}) {
  const params = await searchParams
  const statusFilter = APPOINTMENT_STATUSES.includes(params.status as AppointmentStatus)
    ? (params.status as AppointmentStatus)
    : ''
  const admin = createAdminClient()

  let query = admin
    .from('appointment_requests')
    .select('id, reference, status, created_at, consultation_type, preferred_date, preferred_time, medical_enquiry, admin_notes, patients(full_name,email,whatsapp,country,age,gender), specialties(name), doctors(full_name)')
    .order('created_at', { ascending: false })
    .limit(50)
  if (statusFilter) query = query.eq('status', statusFilter)

  const { data, error } = await query
  if (error) console.error('[v0] admin appointments failed:', error.message)
  const rows = (data ?? []) as unknown as Row[]
  const redirectTo = `/admin/appointments${statusFilter ? `?status=${statusFilter}` : ''}`

  return (
    <>
      <AdminPageHeader
        title="Appointment enquiries"
        description="Review every appointment request, update its status as the hospital confirms, and keep internal notes. A request is never confirmed until the hospital confirms it."
      />
      <AdminNotice saved={params.saved} error={params.error} />

      <nav aria-label="Filter appointments by status" className="flex flex-wrap gap-2">
        <Link
          href="/admin/appointments"
          className={`inline-flex h-9 items-center border px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${!statusFilter ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-gold'}`}
        >
          All
        </Link>
        {APPOINTMENT_STATUSES.map((status) => (
          <Link
            key={status}
            href={`/admin/appointments?status=${status}`}
            className={`inline-flex h-9 items-center border px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${statusFilter === status ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-gold'}`}
          >
            {APPOINTMENT_STATUS_LABEL[status]}
          </Link>
        ))}
      </nav>

      <Stagger className="space-y-5" stagger={0.06}>
        {rows.map((row) => (
          <StaggerItem key={row.id}>
          <RequestCard
            kind="appointment"
            id={row.id}
            reference={row.reference}
            createdAt={row.created_at}
            status={row.status}
            statusLabel={APPOINTMENT_STATUS_LABEL[row.status] ?? row.status}
            statusOptions={APPOINTMENT_STATUSES.map((status) => ({ value: status, label: APPOINTMENT_STATUS_LABEL[status] }))}
            patient={row.patients}
            rows={[
              { label: 'Specialty', value: row.specialties?.name ?? 'Not specified' },
              { label: 'Doctor requested', value: row.doctors?.full_name ?? 'Any available specialist' },
              { label: 'Consultation type', value: row.consultation_type === 'video' ? 'Online video consultation' : 'In-person consultation' },
              { label: 'Preferred date', value: formatPreferredDate(row.preferred_date) },
              { label: 'Preferred time', value: row.preferred_time || 'Flexible' },
            ]}
            message={{ label: 'Medical enquiry', text: row.medical_enquiry }}
            adminNotes={row.admin_notes}
            redirectTo={redirectTo}
          />
          </StaggerItem>
        ))}
        {rows.length === 0 && (
          <p className="border border-dashed border-border bg-background p-10 text-center text-sm text-muted-foreground">
            No appointment requests match this view.
          </p>
        )}
      </Stagger>
    </>
  )
}

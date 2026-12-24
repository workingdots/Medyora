import Link from 'next/link'
import { AdminNotice, AdminPageHeader } from '@/components/admin/ui'
import { RequestCard, type PatientSummary } from '@/components/admin/request-card'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { formatPreferredDate } from '@/lib/format'
import { createAdminClient } from '@/lib/supabase/admin'
import { VIDEO_STATUSES, VIDEO_STATUS_LABEL, type VideoStatus } from '@/lib/types'

type Row = {
  id: string
  reference: string
  status: VideoStatus
  created_at: string
  consultation_phase: string
  preferred_date: string | null
  preferred_time: string | null
  time_zone: string | null
  medical_notes: string | null
  admin_notes: string | null
  patients: PatientSummary | null
  specialties: { name: string } | null
  doctors: { full_name: string } | null
}

export default async function AdminVideoConsultationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; saved?: string; error?: string }>
}) {
  const params = await searchParams
  const statusFilter = VIDEO_STATUSES.includes(params.status as VideoStatus)
    ? (params.status as VideoStatus)
    : ''
  const admin = createAdminClient()

  let query = admin
    .from('video_consultation_requests')
    .select('id, reference, status, created_at, consultation_phase, preferred_date, preferred_time, time_zone, medical_notes, admin_notes, patients(full_name,email,whatsapp,country,age,gender), specialties(name), doctors(full_name)')
    .order('created_at', { ascending: false })
    .limit(50)
  if (statusFilter) query = query.eq('status', statusFilter)

  const { data, error } = await query
  if (error) console.error('[v0] admin video consultations failed:', error.message)
  const rows = (data ?? []) as unknown as Row[]
  const redirectTo = `/admin/video-consultations${statusFilter ? `?status=${statusFilter}` : ''}`

  return (
    <>
      <AdminPageHeader
        title="Video consultation requests"
        description="Pre-treatment and post-treatment video consultation requests. No meeting link is issued until the doctor and hospital confirm the appointment."
      />
      <AdminNotice saved={params.saved} error={params.error} />

      <nav aria-label="Filter video requests by status" className="flex flex-wrap gap-2">
        <Link
          href="/admin/video-consultations"
          className={`inline-flex h-9 items-center border px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${!statusFilter ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-gold'}`}
        >
          All
        </Link>
        {VIDEO_STATUSES.map((status) => (
          <Link
            key={status}
            href={`/admin/video-consultations?status=${status}`}
            className={`inline-flex h-9 items-center border px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${statusFilter === status ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-gold'}`}
          >
            {VIDEO_STATUS_LABEL[status]}
          </Link>
        ))}
      </nav>

      <Stagger className="space-y-5" stagger={0.06}>
        {rows.map((row) => (
          <StaggerItem key={row.id}>
          <RequestCard
            kind="video"
            id={row.id}
            reference={row.reference}
            createdAt={row.created_at}
            status={row.status}
            statusLabel={VIDEO_STATUS_LABEL[row.status] ?? row.status}
            statusOptions={VIDEO_STATUSES.map((status) => ({ value: status, label: VIDEO_STATUS_LABEL[status] }))}
            patient={row.patients}
            rows={[
              { label: 'Consultation phase', value: row.consultation_phase === 'post_treatment' ? 'After treatment' : 'Before treatment' },
              { label: 'Specialty', value: row.specialties?.name ?? 'Not specified' },
              { label: 'Doctor requested', value: row.doctors?.full_name ?? 'Any available specialist' },
              { label: 'Preferred date', value: formatPreferredDate(row.preferred_date) },
              { label: 'Preferred time', value: row.preferred_time || 'Flexible' },
              { label: 'Patient time zone', value: row.time_zone || 'Not provided' },
            ]}
            message={{ label: 'Relevant medical information', text: row.medical_notes }}
            adminNotes={row.admin_notes}
            redirectTo={redirectTo}
          />
          </StaggerItem>
        ))}
        {rows.length === 0 && (
          <p className="border border-dashed border-border bg-background p-10 text-center text-sm text-muted-foreground">
            No video consultation requests match this view.
          </p>
        )}
      </Stagger>
    </>
  )
}

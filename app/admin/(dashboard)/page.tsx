import Link from 'next/link'
import { ArrowRight, Clock, FileText, Stethoscope, Users, Video } from 'lucide-react'
import { AdminPageHeader, AdminNotice, Panel, StatusPill, tdClass, thClass, tableClass } from '@/components/admin/ui'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { formatDate } from '@/lib/format'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  APPOINTMENT_STATUS_LABEL,
  ENQUIRY_STATUS_LABEL,
  QUOTATION_STATUS_LABEL,
  VIDEO_STATUS_LABEL,
  type AppointmentStatus,
  type EnquiryStatus,
  type QuotationStatus,
  type VideoStatus,
} from '@/lib/types'

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>
}) {
  const { saved, error } = await searchParams
  const admin = createAdminClient()

  const [doctors, specialties, appointmentTotals, videoTotals, newAppointmentCount, newVideoCount, appointments, videos, enquiries, quotations] = await Promise.all([
    admin.from('doctors').select('id, full_name, publication_status, last_verified_at').order('full_name'),
    admin.from('specialties').select('id, is_active'),
    admin.from('appointment_requests').select('id', { count: 'exact', head: true }),
    admin.from('video_consultation_requests').select('id', { count: 'exact', head: true }),
    admin.from('appointment_requests').select('id', { count: 'exact', head: true }).eq('status', 'new_enquiry'),
    admin.from('video_consultation_requests').select('id', { count: 'exact', head: true }).eq('status', 'new_request'),
    admin
      .from('appointment_requests')
      .select('id, reference, status, created_at, preferred_date, consultation_type, patients(full_name, country), specialties(name)')
      .order('created_at', { ascending: false })
      .limit(6),
    admin
      .from('video_consultation_requests')
      .select('id, reference, status, created_at, consultation_phase, patients(full_name, country), specialties(name)')
      .order('created_at', { ascending: false })
      .limit(6),
    admin
      .from('patient_enquiries')
      .select('id, reference, status, created_at, treatment_enquiry, patients(full_name, country)')
      .order('created_at', { ascending: false })
      .limit(5),
    admin
      .from('quotation_requests')
      .select('id, reference, status, created_at, patients(full_name, country), service_packages(name)')
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  const doctorRows = doctors.data ?? []
  const publishedDoctors = doctorRows.filter((d) => d.publication_status === 'published').length
  const pendingDoctors = doctorRows.filter((d) => d.publication_status === 'pending_verification').length
  const activeSpecialties = (specialties.data ?? []).filter((s) => s.is_active).length

  const stats = [
    {
      label: 'Doctors listed',
      value: doctorRows.length,
      detail: `${publishedDoctors} published · ${pendingDoctors} pending verification`,
      href: '/admin/doctors',
      icon: Stethoscope,
    },
    {
      label: 'Specialties',
      value: activeSpecialties,
      detail: `${(specialties.data ?? []).length} total in the directory`,
      href: '/admin/specialties',
      icon: FileText,
    },
    {
      label: 'Appointment enquiries',
      value: appointmentTotals.count ?? 0,
      detail: `${newAppointmentCount.count ?? 0} awaiting review`,
      href: '/admin/appointments',
      icon: Users,
    },
    {
      label: 'Video consultation requests',
      value: videoTotals.count ?? 0,
      detail: `${newVideoCount.count ?? 0} awaiting review`,
      href: '/admin/video-consultations',
      icon: Video,
    },
  ]

  return (
    <>
      <AdminPageHeader
        title="Dashboard overview"
        description="A working summary of the directory and every patient request waiting for the MEDYORA team."
      />
      <AdminNotice saved={saved} error={error} />

      <Stagger className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4" stagger={0.07}>
        {stats.map((stat) => (
          <StaggerItem key={stat.label} className="h-full" y={16}>
            <Link
              href={stat.href}
              className="group flex h-full flex-col border border-border bg-background p-5 transition-[border-color,transform] duration-300 ease-out hover:-translate-y-0.5 hover:border-gold"
            >
              <div className="flex items-center justify-between">
                <stat.icon className="size-5 text-gold" aria-hidden="true" />
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
              <p className="mt-4 font-serif text-4xl leading-none text-foreground">{stat.value}</p>
              <p className="mt-2 text-sm font-medium text-foreground">{stat.label}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{stat.detail}</p>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>

      <Stagger className="grid gap-6 xl:grid-cols-2" stagger={0.08} delay={0.05}>
        <StaggerItem className="h-full">
        <Panel
          title="Latest appointment enquiries"
          actions={
            <Link href="/admin/appointments" className="text-xs font-medium underline-offset-4 hover:text-gold hover:underline">
              View all
            </Link>
          }
          className="h-full overflow-hidden"
        >
          <div className="-m-6 overflow-x-auto">
            <table className={tableClass}>
              <thead className="border-b border-border bg-secondary">
                <tr>
                  <th className={thClass}>Reference</th>
                  <th className={thClass}>Patient</th>
                  <th className={thClass}>Specialty</th>
                  <th className={thClass}>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(appointments.data ?? []).map((row) => {
                  const patient = row.patients as unknown as { full_name: string; country: string } | null
                  const specialty = row.specialties as unknown as { name: string } | null
                  return (
                    <tr key={row.id} className="transition-colors hover:bg-secondary/50">
                      <td className={`${tdClass} font-medium`}>{row.reference}</td>
                      <td className={tdClass}>
                        {patient?.full_name ?? '—'}
                        <span className="block text-xs text-muted-foreground">{patient?.country}</span>
                      </td>
                      <td className={tdClass}>{specialty?.name ?? '—'}</td>
                      <td className={tdClass}>
                        <StatusPill
                          label={APPOINTMENT_STATUS_LABEL[row.status as AppointmentStatus] ?? row.status}
                          tone={row.status === 'new_enquiry' ? 'gold' : 'muted'}
                        />
                      </td>
                    </tr>
                  )
                })}
                {(appointments.data ?? []).length === 0 && (
                  <tr>
                    <td className={`${tdClass} text-muted-foreground`} colSpan={4}>
                      No appointment enquiries yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
        </StaggerItem>

        <StaggerItem className="h-full">
        <Panel
          title="Latest video consultation requests"
          actions={
            <Link href="/admin/video-consultations" className="text-xs font-medium underline-offset-4 hover:text-gold hover:underline">
              View all
            </Link>
          }
          className="h-full overflow-hidden"
        >
          <div className="-m-6 overflow-x-auto">
            <table className={tableClass}>
              <thead className="border-b border-border bg-secondary">
                <tr>
                  <th className={thClass}>Reference</th>
                  <th className={thClass}>Patient</th>
                  <th className={thClass}>Phase</th>
                  <th className={thClass}>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(videos.data ?? []).map((row) => {
                  const patient = row.patients as unknown as { full_name: string; country: string } | null
                  return (
                    <tr key={row.id} className="transition-colors hover:bg-secondary/50">
                      <td className={`${tdClass} font-medium`}>{row.reference}</td>
                      <td className={tdClass}>
                        {patient?.full_name ?? '—'}
                        <span className="block text-xs text-muted-foreground">{patient?.country}</span>
                      </td>
                      <td className={tdClass}>
                        {row.consultation_phase === 'pre_treatment' ? 'Before treatment' : 'After treatment'}
                      </td>
                      <td className={tdClass}>
                        <StatusPill
                          label={VIDEO_STATUS_LABEL[row.status as VideoStatus] ?? row.status}
                          tone={row.status === 'new_request' ? 'gold' : 'muted'}
                        />
                      </td>
                    </tr>
                  )
                })}
                {(videos.data ?? []).length === 0 && (
                  <tr>
                    <td className={`${tdClass} text-muted-foreground`} colSpan={4}>
                      No video consultation requests yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
        </StaggerItem>

        <StaggerItem className="h-full">
        <Panel
          title="Latest patient enquiries"
          actions={
            <Link href="/admin/enquiries" className="text-xs font-medium underline-offset-4 hover:text-gold hover:underline">
              View all
            </Link>
          }
          className="h-full"
        >
          <ul className="space-y-4">
            {(enquiries.data ?? []).map((row) => {
              const patient = row.patients as unknown as { full_name: string; country: string } | null
              return (
                <li key={row.id} className="border-b border-border pb-4 last:border-b-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">
                      {row.reference} · {patient?.full_name ?? '—'}
                    </p>
                    <StatusPill label={ENQUIRY_STATUS_LABEL[row.status as EnquiryStatus] ?? row.status} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {row.treatment_enquiry}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Clock className="size-3" aria-hidden="true" />
                    {formatDate(row.created_at, true)} · {patient?.country}
                  </p>
                </li>
              )
            })}
            {(enquiries.data ?? []).length === 0 && (
              <li className="text-sm text-muted-foreground">No patient enquiries yet.</li>
            )}
          </ul>
        </Panel>
        </StaggerItem>

        <StaggerItem className="h-full">
        <Panel
          title="Latest quotation requests"
          actions={
            <Link href="/admin/quotations" className="text-xs font-medium underline-offset-4 hover:text-gold hover:underline">
              View all
            </Link>
          }
          className="h-full"
        >
          <ul className="space-y-4">
            {(quotations.data ?? []).map((row) => {
              const patient = row.patients as unknown as { full_name: string; country: string } | null
              const pkg = row.service_packages as unknown as { name: string } | null
              return (
                <li key={row.id} className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-4 last:border-b-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {row.reference} · {patient?.full_name ?? '—'}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {pkg?.name ? `${pkg.name} package` : 'Individual services'} · {patient?.country}
                    </p>
                  </div>
                  <StatusPill label={QUOTATION_STATUS_LABEL[row.status as QuotationStatus] ?? row.status} />
                </li>
              )
            })}
            {(quotations.data ?? []).length === 0 && (
              <li className="text-sm text-muted-foreground">No quotation requests yet.</li>
            )}
          </ul>
        </Panel>
        </StaggerItem>
      </Stagger>
    </>
  )
}

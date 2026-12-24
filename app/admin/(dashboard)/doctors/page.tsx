import Link from 'next/link'
import { Search } from 'lucide-react'
import { AdminNotice, AdminPageHeader, Panel, StatusPill, tdClass, thClass, tableClass } from '@/components/admin/ui'
import { SelectShell } from "@/components/forms/form-controls"
import { inputClass, selectClass } from "@/components/forms/field-styles"
import { createAdminClient } from '@/lib/supabase/admin'
import { PUBLICATION_STATUS_LABEL, type PublicationStatus } from '@/lib/types'

const PAGE_SIZE = 25

const STATUS_TONE: Record<string, 'gold' | 'navy' | 'muted' | 'danger'> = {
  published: 'navy',
  pending_verification: 'gold',
  draft: 'muted',
  deactivated: 'danger',
}

export default async function AdminDoctorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string; saved?: string; error?: string }>
}) {
  const params = await searchParams
  const q = (params.q ?? '').trim()
  const status = params.status ?? ''
  const page = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1)
  const admin = createAdminClient()

  let query = admin
    .from('doctors')
    .select('id, full_name, slug, designation, department, publication_status, appointment_eligible, video_consultation_eligible, doctor_specialties(specialties(name))', { count: 'exact' })
    .order('full_name', { ascending: true })

  if (q) query = query.or(`full_name.ilike.%${q}%,department.ilike.%${q}%,designation.ilike.%${q}%`)
  if (['published', 'pending_verification', 'draft', 'deactivated'].includes(status)) {
    query = query.eq('publication_status', status)
  }

  const from = (page - 1) * PAGE_SIZE
  const { data, count, error } = await query.range(from, from + PAGE_SIZE - 1)

  if (error) console.error('[v0] admin doctors query failed:', error.message)

  const total = count ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const rows = data ?? []

  function pageHref(target: number) {
    const search = new URLSearchParams()
    if (q) search.set('q', q)
    if (status) search.set('status', status)
    search.set('page', String(target))
    return `/admin/doctors?${search.toString()}`
  }

  return (
    <>
      <AdminPageHeader
        title="Doctor management"
        description="Add doctors, edit profiles, manage publication status, and control who can receive appointment and video consultation requests."
        action={{ href: '/admin/doctors/new', label: 'Add doctor' }}
      />
      <AdminNotice saved={params.saved} error={params.error} />

      <div className="border border-border bg-background p-5">
        <form method="get" className="grid gap-4 lg:grid-cols-[1fr_220px_auto] lg:items-end">
          <div className="flex flex-col gap-2">
            <label htmlFor="admin-doctor-search" className="field-label">
              Search
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                id="admin-doctor-search"
                name="q"
                defaultValue={q}
                placeholder="Name, designation or department"
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="admin-doctor-status" className="field-label">
              Publication status
            </label>
            <SelectShell>
              <select id="admin-doctor-status" name="status" defaultValue={status} className={selectClass}>
                <option value="">All statuses</option>
                {Object.entries(PUBLICATION_STATUS_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </SelectShell>
          </div>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Apply filters
          </button>
        </form>
      </div>

      <Panel
        title={`${total} doctor${total === 1 ? '' : 's'}`}
        description={q || status ? 'Filtered results' : 'All doctors in the MEDYORA directory'}
        className="overflow-hidden"
      >
        <div className="-m-6 overflow-x-auto">
          <table className={tableClass}>
            <thead className="border-b border-border bg-secondary">
              <tr>
                <th className={thClass}>Doctor</th>
                <th className={thClass}>Specialties</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Eligibility</th>
                <th className={thClass}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => {
                const specialties = ((row.doctor_specialties ?? []) as unknown as { specialties: { name: string } | null }[])
                  .map((link) => link.specialties?.name)
                  .filter(Boolean)
                  .join(', ')
                return (
                  <tr key={row.id}>
                    <td className={tdClass}>
                      <span className="font-medium">{row.full_name}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {row.designation ?? 'No designation'}
                        {row.department ? ` · ${row.department}` : ''}
                      </span>
                    </td>
                    <td className={`${tdClass} max-w-[220px] text-xs text-muted-foreground`}>{specialties || '—'}</td>
                    <td className={tdClass}>
                      <StatusPill
                        label={PUBLICATION_STATUS_LABEL[row.publication_status as PublicationStatus] ?? row.publication_status}
                        tone={STATUS_TONE[row.publication_status] ?? 'muted'}
                      />
                    </td>
                    <td className={`${tdClass} text-xs text-muted-foreground`}>
                      <span className="block">Appointment: {row.appointment_eligible ? 'Eligible' : 'Not verified'}</span>
                      <span className="block">Video: {row.video_consultation_eligible ? 'Eligible' : 'Not verified'}</span>
                    </td>
                    <td className={`${tdClass} text-right`}>
                      <div className="flex justify-end gap-3 whitespace-nowrap">
                        <Link
                          href={`/admin/doctors/${row.id}`}
                          className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground underline-offset-4 hover:text-gold hover:underline"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/admin/availability?doctor=${row.id}`}
                          className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground underline-offset-4 hover:text-gold hover:underline"
                        >
                          Availability
                        </Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td className={`${tdClass} text-muted-foreground`} colSpan={5}>
                    No doctors match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      {totalPages > 1 && (
        <nav aria-label="Doctor list pages" className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={pageHref(page - 1)}
                className="inline-flex h-9 items-center border border-border bg-background px-4 text-[11px] font-semibold uppercase tracking-[0.14em] hover:border-gold"
              >
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={pageHref(page + 1)}
                className="inline-flex h-9 items-center border border-border bg-background px-4 text-[11px] font-semibold uppercase tracking-[0.14em] hover:border-gold"
              >
                Next
              </Link>
            )}
          </div>
        </nav>
      )}
    </>
  )
}

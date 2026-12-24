import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import {
  assignSpecialtyAction,
  removeSpecialtyAction,
  setDoctorStatusAction,
  updateDoctorAction,
} from '@/app/admin/actions'
import { DoctorFormFields } from '@/components/admin/doctor-form-fields'
import { AdminNotice, AdminPageHeader, Panel, StatusPill } from '@/components/admin/ui'
import { SelectShell } from "@/components/forms/form-controls"
import { selectClass } from "@/components/forms/field-styles"
import { createAdminClient } from '@/lib/supabase/admin'
import { PUBLICATION_STATUS_LABEL, type Doctor, type PublicationStatus } from '@/lib/types'

export default async function AdminEditDoctorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ saved?: string; error?: string }>
}) {
  const [{ id }, notice] = await Promise.all([params, searchParams])
  const admin = createAdminClient()

  const [doctorResult, linksResult, specialtiesResult] = await Promise.all([
    admin.from('doctors').select('*').eq('id', id).maybeSingle(),
    admin.from('doctor_specialties').select('specialty_id, is_primary, specialties(id, name, category)').eq('doctor_id', id),
    admin.from('specialties').select('id, name, category').order('sort_order'),
  ])

  if (doctorResult.error || !doctorResult.data) notFound()
  const doctor = doctorResult.data as Doctor
  const links = (linksResult.data ?? []) as unknown as { specialty_id: string; is_primary: boolean; specialties: { id: string; name: string; category: string } | null }[]
  const allSpecialties = specialtiesResult.data ?? []
  const assignedIds = new Set(links.map((link) => link.specialty_id))
  const available = allSpecialties.filter((specialty) => !assignedIds.has(specialty.id))
  const redirectTo = `/admin/doctors/${id}`

  return (
    <>
      <AdminPageHeader
        title={doctor.full_name}
        description={`${doctor.designation ?? 'No designation'}${doctor.department ? ` · ${doctor.department}` : ''}`}
        action={{ href: `/doctors/${doctor.slug}`, label: 'View public profile' }}
      />
      <AdminNotice saved={notice.saved} error={notice.error} />

      <Panel title="Publication & eligibility" description="Shortcuts for the most common changes. Full details can be edited in the profile form below.">
        <div className="flex flex-wrap items-center gap-3">
          <StatusPill
            label={PUBLICATION_STATUS_LABEL[doctor.publication_status as PublicationStatus] ?? doctor.publication_status}
            tone={doctor.publication_status === 'published' ? 'navy' : doctor.publication_status === 'pending_verification' ? 'gold' : 'muted'}
          />
          {doctor.publication_status !== 'published' && (
            <form action={setDoctorStatusAction}>
              <input type="hidden" name="id" value={doctor.id} />
              <input type="hidden" name="publication_status" value="published" />
              <input type="hidden" name="redirectTo" value={redirectTo} />
              <button type="submit" className="inline-flex h-9 items-center border border-gold px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground transition-colors hover:bg-gold hover:text-primary">
                Publish profile
              </button>
            </form>
          )}
          {doctor.publication_status === 'published' && (
            <form action={setDoctorStatusAction}>
              <input type="hidden" name="id" value={doctor.id} />
              <input type="hidden" name="publication_status" value="deactivated" />
              <input type="hidden" name="redirectTo" value={redirectTo} />
              <button type="submit" className="inline-flex h-9 items-center border border-destructive/40 px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-destructive transition-colors hover:bg-destructive hover:text-primary-foreground">
                Deactivate profile
              </button>
            </form>
          )}
          <Link
            href={`/admin/availability?doctor=${doctor.id}`}
            className="inline-flex h-9 items-center border border-border px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground transition-colors hover:border-gold"
          >
            Manage availability
          </Link>
          {doctor.source_url && (
            <a
              href={doctor.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground underline-offset-4 hover:text-gold hover:underline"
            >
              Official source
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          )}
        </div>
        <div className="mt-4 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
          <p>Appointment eligibility: {doctor.appointment_eligible ? 'Eligible' : 'Not verified'}</p>
          <p>Video consultation eligibility: {doctor.video_consultation_eligible ? 'Eligible' : 'Not verified'}</p>
        </div>
      </Panel>

      <Panel title="Specialty assignments" description="Assign this doctor to one or more specialties in the public directory.">
        <div className="space-y-5">
          <ul className="flex flex-wrap gap-2">
            {links.map((link) => (
              <li key={link.specialty_id} className="flex items-center gap-2 border border-border bg-secondary px-3 py-1.5 text-xs">
                <span className="text-foreground">{link.specialties?.name ?? 'Unknown'}</span>
                {link.is_primary && <span className="text-[10px] uppercase tracking-[0.12em] text-gold">Primary</span>}
                <form action={removeSpecialtyAction}>
                  <input type="hidden" name="doctor_id" value={doctor.id} />
                  <input type="hidden" name="specialty_id" value={link.specialty_id} />
                  <button type="submit" aria-label={`Remove ${link.specialties?.name ?? 'specialty'}`} className="text-muted-foreground hover:text-destructive">
                    ×
                  </button>
                </form>
              </li>
            ))}
            {links.length === 0 && (
              <li className="text-sm text-muted-foreground">No specialties assigned yet. Unassigned published doctors will not appear under any specialty page.</li>
            )}
          </ul>

          {available.length > 0 && (
            <form action={assignSpecialtyAction} className="flex flex-wrap items-end gap-3">
              <input type="hidden" name="doctor_id" value={doctor.id} />
              <div className="min-w-[240px] flex-1">
                <label htmlFor="assign-specialty" className="field-label">
                  Add specialty
                </label>
                <SelectShell className="mt-2">
                  <select id="assign-specialty" name="specialty_id" required className={selectClass}>
                    <option value="">Select a specialty</option>
                    {available.map((specialty) => (
                      <option key={specialty.id} value={specialty.id}>
                        {specialty.name}
                      </option>
                    ))}
                  </select>
                </SelectShell>
              </div>
              <label className="flex h-11 items-center gap-2 text-sm text-foreground">
                <input type="checkbox" name="is_primary" className="accent-[#c7a46a]" />
                Primary
              </label>
              <button type="submit" className="inline-flex h-11 items-center bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90">
                Assign
              </button>
            </form>
          )}
        </div>
      </Panel>

      <form action={updateDoctorAction}>
        <input type="hidden" name="id" value={doctor.id} />
        <input type="hidden" name="redirectTo" value={redirectTo} />
        <Panel title="Doctor profile" description="All fields shown here feed the public profile. Leave anything unverified blank so the public page shows “Awaiting verification”.">
          <DoctorFormFields doctor={doctor} />
          <div className="mt-8 flex flex-wrap items-center justify-end gap-4 border-t border-border pt-6">
            <Link href="/admin/doctors" className="text-sm text-muted-foreground underline-offset-4 hover:text-gold hover:underline">
              Back to doctors
            </Link>
            <button
              type="submit"
              className="inline-flex h-11 items-center bg-primary px-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Save profile
            </button>
          </div>
        </Panel>
      </form>
    </>
  )
}

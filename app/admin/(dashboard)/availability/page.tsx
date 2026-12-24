import Link from 'next/link'
import { addAvailabilityAction, deleteAvailabilityAction, toggleAvailabilityAction } from '@/app/admin/actions'
import { AdminNotice, AdminPageHeader, Panel, StatusPill, tdClass, thClass, tableClass } from '@/components/admin/ui'
import { Field, SelectShell } from "@/components/forms/form-controls"
import { inputClass, selectClass } from "@/components/forms/field-styles"
import { createAdminClient } from '@/lib/supabase/admin'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function formatTime(value: string) {
  const [hour, minute] = value.split(':')
  const h = Number(hour)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const display = h % 12 === 0 ? 12 : h % 12
  return `${display}:${minute} ${suffix}`
}

export default async function AdminAvailabilityPage({
  searchParams,
}: {
  searchParams: Promise<{ doctor?: string; saved?: string; error?: string }>
}) {
  const params = await searchParams
  const doctorId = params.doctor ?? ''
  const admin = createAdminClient()

  const { data: doctorList } = await admin
    .from('doctors')
    .select('id, full_name, designation, publication_status')
    .order('full_name')
    .limit(400)

  if (!doctorId) {
    return (
      <>
        <AdminPageHeader
          title="Doctor availability"
          description="Select a doctor to view or record consultation availability. Availability is only shown publicly once it has been confirmed by the hospital."
        />
        <AdminNotice saved={params.saved} error={params.error} />
        <Panel title="Choose a doctor">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {(doctorList ?? []).map((doctor) => (
              <li key={doctor.id}>
                <Link
                  href={`/admin/availability?doctor=${doctor.id}`}
                  className="flex h-full flex-col border border-border p-4 transition-colors hover:border-gold"
                >
                  <span className="text-sm font-medium text-foreground">{doctor.full_name}</span>
                  <span className="mt-0.5 text-xs text-muted-foreground">{doctor.designation ?? 'No designation'}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </>
    )
  }

  const [doctorResult, availabilityResult] = await Promise.all([
    admin.from('doctors').select('id, full_name, designation').eq('id', doctorId).maybeSingle(),
    admin
      .from('doctor_availability')
      .select('id, day_of_week, start_time, end_time, consultation_mode, confirmed_by_hospital, notes')
      .eq('doctor_id', doctorId)
      .order('day_of_week')
      .order('start_time'),
  ])

  const doctor = doctorResult.data
  const rows = availabilityResult.data ?? []

  return (
    <>
      <AdminPageHeader
        title={doctor ? `Availability — ${doctor.full_name}` : 'Doctor availability'}
        description="Record availability only after the hospital has confirmed it. Until then, leave “Confirmed by hospital” unticked."
        action={{ href: `/admin/doctors/${doctorId}`, label: 'Back to profile' }}
      />
      <AdminNotice saved={params.saved} error={params.error} />

      <Panel title="Recorded availability">
        <div className="-m-6 overflow-x-auto">
          <table className={tableClass}>
            <thead className="border-b border-border bg-secondary">
              <tr>
                <th className={thClass}>Day</th>
                <th className={thClass}>Time</th>
                <th className={thClass}>Mode</th>
                <th className={thClass}>Hospital confirmed</th>
                <th className={thClass}>Notes</th>
                <th className={thClass}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className={`${tdClass} font-medium`}>{DAYS[row.day_of_week]}</td>
                  <td className={tdClass}>
                    {formatTime(row.start_time)} – {formatTime(row.end_time)}
                  </td>
                  <td className={tdClass}>
                    {row.consultation_mode === 'both'
                      ? 'In-person & video'
                      : row.consultation_mode === 'video'
                        ? 'Video'
                        : 'In-person'}
                  </td>
                  <td className={tdClass}>
                    <form action={toggleAvailabilityAction} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={row.id} />
                      <input type="hidden" name="doctor_id" value={doctorId} />
                      <label className="flex items-center gap-2 text-xs text-muted-foreground">
                        <input type="checkbox" name="confirmed_by_hospital" defaultChecked={row.confirmed_by_hospital} className="accent-[#c7a46a]" />
                        <StatusPill label={row.confirmed_by_hospital ? 'Confirmed' : 'Pending'} tone={row.confirmed_by_hospital ? 'navy' : 'gold'} />
                      </label>
                      <button type="submit" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground underline-offset-4 hover:text-gold hover:underline">
                        Save
                      </button>
                    </form>
                  </td>
                  <td className={`${tdClass} text-xs text-muted-foreground`}>{row.notes ?? '—'}</td>
                  <td className={`${tdClass} text-right`}>
                    <form action={deleteAvailabilityAction}>
                      <input type="hidden" name="id" value={row.id} />
                      <input type="hidden" name="doctor_id" value={doctorId} />
                      <button type="submit" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-destructive underline-offset-4 hover:underline">
                        Remove
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td className={`${tdClass} text-muted-foreground`} colSpan={6}>
                    No availability recorded. Public profile shows availability as confirmed by the hospital on request.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Add availability" description="For example: Monday, 10:00–13:00, in-person, hospital confirmed.">
        <form action={addAvailabilityAction} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <input type="hidden" name="doctor_id" value={doctorId} />
          <Field label="Day of week" htmlFor="day_of_week" required>
            <SelectShell>
              <select id="day_of_week" name="day_of_week" required className={selectClass} defaultValue="1">
                {DAYS.map((day, index) => (
                  <option key={day} value={index}>
                    {day}
                  </option>
                ))}
              </select>
            </SelectShell>
          </Field>
          <Field label="Start time" htmlFor="start_time" required>
            <input id="start_time" name="start_time" type="time" required defaultValue="10:00" className={inputClass} />
          </Field>
          <Field label="End time" htmlFor="end_time" required>
            <input id="end_time" name="end_time" type="time" required defaultValue="13:00" className={inputClass} />
          </Field>
          <Field label="Consultation mode" htmlFor="consultation_mode" required>
            <SelectShell>
              <select id="consultation_mode" name="consultation_mode" required className={selectClass} defaultValue="in_person">
                <option value="in_person">In-person</option>
                <option value="video">Video</option>
                <option value="both">In-person & video</option>
              </select>
            </SelectShell>
          </Field>
          <Field label="Notes" htmlFor="notes" hint="Optional internal note" className="sm:col-span-2">
            <input id="notes" name="notes" className={inputClass} />
          </Field>
          <label className="flex items-center gap-2 text-sm text-foreground sm:col-span-2 lg:mt-7">
            <input type="checkbox" name="confirmed_by_hospital" className="accent-[#c7a46a]" />
            Confirmed by hospital
          </label>
          <div className="sm:col-span-2 lg:col-span-4 lg:flex lg:justify-end">
            <button type="submit" className="inline-flex h-11 items-center bg-primary px-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90">
              Add availability
            </button>
          </div>
        </form>
      </Panel>
    </>
  )
}

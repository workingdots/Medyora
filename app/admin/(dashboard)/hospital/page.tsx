import { updateHospitalAction } from '@/app/admin/actions'
import { AdminNotice, AdminPageHeader, Panel } from '@/components/admin/ui'
import { Field, SelectShell } from "@/components/forms/form-controls"
import { inputClass, selectClass, textareaClass } from "@/components/forms/field-styles"
import { formatDate } from '@/lib/format'
import { createAdminClient } from '@/lib/supabase/admin'
import type { HospitalPartner } from '@/lib/types'

export default async function AdminHospitalPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>
}) {
  const params = await searchParams
  const admin = createAdminClient()
  const { data } = await admin.from('hospital_partners').select('*').order('created_at').limit(1).maybeSingle()
  const hospital = data as HospitalPartner | null

  return (
    <>
      <AdminPageHeader
        title="Hospital network"
        description="Manage how MEDYORA's hospital collaborator is presented. Use only approved partnership wording and verified facility information."
        action={hospital ? { href: '/about#network', label: 'View public section' } : undefined}
      />
      <AdminNotice saved={params.saved} error={params.error} />

      {hospital ? (
        <form action={updateHospitalAction}>
          <input type="hidden" name="id" value={hospital.id} />
          <Panel
            title={hospital.name}
            description={hospital.last_verified_at ? `Details last updated ${formatDate(hospital.last_verified_at)}` : undefined}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Hospital name" htmlFor="h-name" required>
                <input id="h-name" name="name" required defaultValue={hospital.name} className={inputClass} />
              </Field>
              <Field label="Short name" htmlFor="h-short">
                <input id="h-short" name="short_name" defaultValue={hospital.short_name ?? ''} className={inputClass} />
              </Field>
              <Field label="Summary" htmlFor="h-summary" hint="One line shown above the network section" className="sm:col-span-2">
                <input id="h-summary" name="summary" defaultValue={hospital.summary ?? ''} className={inputClass} />
              </Field>
              <Field label="Description" htmlFor="h-description" className="sm:col-span-2">
                <textarea id="h-description" name="description" defaultValue={hospital.description ?? ''} className={`${textareaClass} min-h-[120px]`} />
              </Field>
              <Field label="Address" htmlFor="h-address" className="sm:col-span-2">
                <input id="h-address" name="address" defaultValue={hospital.address ?? ''} className={inputClass} />
              </Field>
              <Field label="City" htmlFor="h-city">
                <input id="h-city" name="city" defaultValue={hospital.city ?? ''} className={inputClass} />
              </Field>
              <Field label="State" htmlFor="h-state">
                <input id="h-state" name="state" defaultValue={hospital.state ?? ''} className={inputClass} />
              </Field>
              <Field label="Country" htmlFor="h-country">
                <input id="h-country" name="country" defaultValue={hospital.country ?? ''} className={inputClass} />
              </Field>
              <Field label="Partnership status" htmlFor="h-status" hint="e.g. initial_collaboration, formal_agreement">
                <SelectShell>
                  <select id="h-status" name="partnership_status" defaultValue={hospital.partnership_status} className={selectClass}>
                    <option value="initial_collaboration">Initial collaboration</option>
                    <option value="formal_agreement">Formal agreement</option>
                    <option value="paused">Paused</option>
                  </select>
                </SelectShell>
              </Field>
              <Field label="Official website URL" htmlFor="h-website">
                <input id="h-website" name="website_url" type="url" defaultValue={hospital.website_url ?? ''} className={inputClass} />
              </Field>
              <Field label="Official doctor directory URL" htmlFor="h-doctors-url">
                <input id="h-doctors-url" name="official_doctors_url" type="url" defaultValue={hospital.official_doctors_url ?? ''} className={inputClass} />
              </Field>
              <Field label="Departments" htmlFor="h-departments" hint="One per line — published as verified departments" className="sm:col-span-2">
                <textarea id="h-departments" name="departments" defaultValue={hospital.departments.join('\n')} className={`${textareaClass} min-h-[180px]`} />
              </Field>
              <Field
                label="Facilities"
                htmlFor="h-facilities"
                hint="One per line. Leave empty until the hospital approves the information; the site then states that details await approval."
                className="sm:col-span-2"
              >
                <textarea id="h-facilities" name="facilities" defaultValue={hospital.facilities.join('\n')} className={textareaClass} />
              </Field>
            </div>

            <div className="mt-6 flex flex-wrap gap-8 border-t border-border pt-6">
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" name="partnership_verified" defaultChecked={hospital.partnership_verified} className="accent-[#c7a46a]" />
                Partnership details verified
              </label>
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" name="is_active" defaultChecked={hospital.is_active} className="accent-[#c7a46a]" />
                Active on the public website
              </label>
            </div>

            <div className="mt-8 flex justify-end border-t border-border pt-6">
              <button type="submit" className="inline-flex h-11 items-center bg-primary px-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90">
                Save hospital information
              </button>
            </div>
          </Panel>
        </form>
      ) : (
        <p className="border border-dashed border-border bg-background p-10 text-center text-sm text-muted-foreground">
          No hospital partner record found. Run the seed script to create the initial record.
        </p>
      )}
    </>
  )
}

import Link from 'next/link'
import { updateCredentialsAction } from '@/app/admin/actions'
import { AdminNotice, AdminPageHeader } from '@/components/admin/ui'
import { Field } from "@/components/forms/form-controls"
import { inputClass, textareaClass } from "@/components/forms/field-styles"
import { createAdminClient } from '@/lib/supabase/admin'

const PAGE_SIZE = 8

export default async function AdminCredentialsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; saved?: string; error?: string }>
}) {
  const params = await searchParams
  const q = (params.q ?? '').trim()
  const page = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1)
  const admin = createAdminClient()

  let query = admin
    .from('doctors')
    .select('id, full_name, designation, qualifications, experience_years, experience_verification_source, areas_of_expertise, languages', { count: 'exact' })
    .order('full_name', { ascending: true })
    .order('id')
  if (q) query = query.or(`full_name.ilike.%${q}%,department.ilike.%${q}%`)

  const from = (page - 1) * PAGE_SIZE
  const { data, count, error } = await query.range(from, from + PAGE_SIZE - 1)
  if (error) console.error('[v0] credentials query failed:', error.message)

  const rows = data ?? []
  const total = count ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const currentQuery = q ? `q=${encodeURIComponent(q)}&` : ''

  return (
    <>
      <AdminPageHeader
        title="Experience & qualifications"
        description="Update verified experience, qualifications, languages and areas of expertise. Anything left blank appears to patients as “Awaiting verification” — never invent values."
      />
      <AdminNotice saved={params.saved} error={params.error} />

      <form method="get" className="flex flex-wrap items-end gap-3 border border-border bg-background p-5">
        <div className="min-w-[240px] flex-1">
          <label htmlFor="cred-search" className="field-label">
            Find a doctor
          </label>
          <input id="cred-search" name="q" defaultValue={q} placeholder="Search by name or department" className={`${inputClass} mt-2`} />
        </div>
        <button type="submit" className="inline-flex h-11 items-center bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90">
          Search
        </button>
      </form>

      <p className="text-xs text-muted-foreground">
        {total} doctor{total === 1 ? '' : 's'} · page {page} of {totalPages}
      </p>

      <div className="space-y-5">
        {rows.map((doctor) => {
          const redirectTo = `/admin/credentials?${currentQuery}page=${page}`
          return (
            <form key={doctor.id} action={updateCredentialsAction} className="border border-border bg-background">
              <input type="hidden" name="id" value={doctor.id} />
              <input type="hidden" name="redirectTo" value={redirectTo} />
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-4">
                <div>
                  <h2 className="text-xl leading-snug">{doctor.full_name}</h2>
                  <p className="text-xs text-muted-foreground">{doctor.designation ?? 'No designation'}</p>
                </div>
                <Link href={`/admin/doctors/${doctor.id}`} className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground underline-offset-4 hover:text-gold hover:underline">
                  Open full profile
                </Link>
              </header>
              <div className="grid gap-5 p-6 sm:grid-cols-2">
                <Field label="Qualifications" htmlFor={`qualifications-${doctor.id}`}>
                  <input id={`qualifications-${doctor.id}`} name="qualifications" defaultValue={doctor.qualifications ?? ''} className={inputClass} />
                </Field>
                <Field label="Years of experience" htmlFor={`experience-${doctor.id}`} hint="0–70, or blank if unverified">
                  <input id={`experience-${doctor.id}`} name="experience_years" type="number" min={0} max={70} defaultValue={doctor.experience_years ?? ''} className={inputClass} />
                </Field>
                <Field label="Verification source" htmlFor={`source-${doctor.id}`} hint="e.g. Hospital HR confirmation letter dated …" className="sm:col-span-2">
                  <input id={`source-${doctor.id}`} name="experience_verification_source" defaultValue={doctor.experience_verification_source ?? ''} className={inputClass} />
                </Field>
                <Field label="Languages spoken" htmlFor={`languages-${doctor.id}`} hint="Comma separated">
                  <input id={`languages-${doctor.id}`} name="languages" defaultValue={(doctor.languages ?? []).join(', ')} className={inputClass} />
                </Field>
                <Field label="Areas of expertise" htmlFor={`expertise-${doctor.id}`} hint="One per line">
                  <textarea id={`expertise-${doctor.id}`} name="areas_of_expertise" defaultValue={(doctor.areas_of_expertise ?? []).join('\n')} className={textareaClass} />
                </Field>
              </div>
              <div className="flex justify-end border-t border-border px-6 py-4">
                <button type="submit" className="inline-flex h-10 items-center bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90">
                  Save credentials
                </button>
              </div>
            </form>
          )
        })}
        {rows.length === 0 && (
          <p className="border border-dashed border-border bg-background p-8 text-sm text-muted-foreground">
            No doctors match that search.
          </p>
        )}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Credential list pages" className="flex justify-between">
          {page > 1 ? (
            <Link href={`/admin/credentials?${currentQuery}page=${page - 1}`} className="inline-flex h-9 items-center border border-border bg-background px-4 text-[11px] font-semibold uppercase tracking-[0.14em] hover:border-gold">
              Previous
            </Link>
          ) : (
            <span />
          )}
          {page < totalPages && (
            <Link href={`/admin/credentials?${currentQuery}page=${page + 1}`} className="inline-flex h-9 items-center border border-border bg-background px-4 text-[11px] font-semibold uppercase tracking-[0.14em] hover:border-gold">
              Next
            </Link>
          )}
        </nav>
      )}
    </>
  )
}

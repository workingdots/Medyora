import Link from 'next/link'
import { AdminNotice, AdminPageHeader, Panel, StatusPill, tdClass, thClass, tableClass } from '@/components/admin/ui'
import { createAdminClient } from '@/lib/supabase/admin'
import { SPECIALTY_CATEGORY_LABEL, type SpecialtyCategory } from '@/lib/types'

export default async function AdminSpecialtiesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>
}) {
  const params = await searchParams
  const admin = createAdminClient()

  const { data, error } = await admin
    .from('specialties')
    .select('id, slug, name, category, tagline, sort_order, is_active, doctor_specialties(count)')
    .order('sort_order', { ascending: true })

  if (error) console.error('[v0] admin specialties failed:', error.message)
  const rows = (data ?? []) as unknown as {
    id: string
    slug: string
    name: string
    category: SpecialtyCategory
    tagline: string | null
    sort_order: number
    is_active: boolean
    doctor_specialties: { count: number }[]
  }[]

  return (
    <>
      <AdminPageHeader
        title="Specialty management"
        description="Add specialties and manage the public directory content: conditions, services and ordering."
        action={{ href: '/admin/specialties/new', label: 'Add specialty' }}
      />
      <AdminNotice saved={params.saved} error={params.error} />

      <Panel title={`${rows.length} specialties`} className="overflow-hidden">
        <div className="-m-6 overflow-x-auto">
          <table className={tableClass}>
            <thead className="border-b border-border bg-secondary">
              <tr>
                <th className={thClass}>Specialty</th>
                <th className={thClass}>Category</th>
                <th className={thClass}>Doctors</th>
                <th className={thClass}>Order</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className={tdClass}>
                    <span className="font-medium">{row.name}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">/{row.slug}</span>
                  </td>
                  <td className={`${tdClass} text-xs text-muted-foreground`}>{SPECIALTY_CATEGORY_LABEL[row.category]}</td>
                  <td className={tdClass}>{row.doctor_specialties?.[0]?.count ?? 0}</td>
                  <td className={tdClass}>{row.sort_order}</td>
                  <td className={tdClass}>
                    <StatusPill label={row.is_active ? 'Active' : 'Hidden'} tone={row.is_active ? 'navy' : 'muted'} />
                  </td>
                  <td className={`${tdClass} text-right`}>
                    <Link
                      href={`/admin/specialties/${row.id}`}
                      className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground underline-offset-4 hover:text-gold hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}

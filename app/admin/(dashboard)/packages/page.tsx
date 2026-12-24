import { updateAddonAction, updatePackageAction } from '@/app/admin/actions'
import { AdminNotice, AdminPageHeader, Panel } from '@/components/admin/ui'
import { Field } from "@/components/forms/form-controls"
import { inputClass, textareaClass } from "@/components/forms/field-styles"
import { createAdminClient } from '@/lib/supabase/admin'
import type { ServiceAddon, ServicePackage } from '@/lib/types'

export default async function AdminPackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>
}) {
  const params = await searchParams
  const admin = createAdminClient()
  const [packagesResult, addonsResult] = await Promise.all([
    admin.from('service_packages').select('*').order('sort_order'),
    admin.from('service_addons').select('*').order('sort_order'),
  ])
  const packages = (packagesResult.data ?? []) as ServicePackage[]
  const addons = (addonsResult.data ?? []) as ServiceAddon[]

  return (
    <>
      <AdminPageHeader
        title="Packages & travel services"
        description="Manage the MEDYORA service packages and the individual services patients can add to a quotation request. Do not publish invented prices."
      />
      <AdminNotice saved={params.saved} error={params.error} />

      <div className="space-y-5">
        <h2 className="text-2xl">Service packages</h2>
        {packages.map((pkg) => (
          <form key={pkg.id} action={updatePackageAction} className="border border-border bg-background">
            <input type="hidden" name="id" value={pkg.id} />
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-4">
              <div>
                <h3 className="text-xl">{pkg.name}</h3>
                <p className="text-xs text-muted-foreground">/{pkg.slug}</p>
              </div>
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" name="is_active" defaultChecked={pkg.is_active} className="accent-[#c7a46a]" />
                Active
              </label>
            </header>
            <div className="grid gap-5 p-6 sm:grid-cols-2">
              <Field label="Package name" htmlFor={`pkg-name-${pkg.id}`}>
                <input id={`pkg-name-${pkg.id}`} name="name" defaultValue={pkg.name} className={inputClass} />
              </Field>
              <Field label="Tagline" htmlFor={`pkg-tagline-${pkg.id}`}>
                <input id={`pkg-tagline-${pkg.id}`} name="tagline" defaultValue={pkg.tagline ?? ''} className={inputClass} />
              </Field>
              <Field label="Tier" htmlFor={`pkg-tier-${pkg.id}`} hint="1 = Essential, 2 = Comfort, 3 = Premium">
                <input id={`pkg-tier-${pkg.id}`} name="tier" type="number" min={1} max={9} defaultValue={pkg.tier} className={inputClass} />
              </Field>
              <Field label="Sort order" htmlFor={`pkg-order-${pkg.id}`}>
                <input id={`pkg-order-${pkg.id}`} name="sort_order" type="number" defaultValue={pkg.sort_order} className={inputClass} />
              </Field>
              <Field label="Description" htmlFor={`pkg-desc-${pkg.id}`} className="sm:col-span-2">
                <textarea id={`pkg-desc-${pkg.id}`} name="description" defaultValue={pkg.description ?? ''} className={textareaClass} />
              </Field>
              <Field label="Inclusions" htmlFor={`pkg-features-${pkg.id}`} hint="One per line" className="sm:col-span-2">
                <textarea id={`pkg-features-${pkg.id}`} name="features" defaultValue={pkg.features.join('\n')} className={textareaClass} />
              </Field>
            </div>
            <div className="flex justify-end border-t border-border px-6 py-4">
              <button type="submit" className="inline-flex h-10 items-center bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90">
                Save package
              </button>
            </div>
          </form>
        ))}
      </div>

      <Panel title="Individual services & add-ons" description="Shown in the quotation form and the packages page.">
        <div className="space-y-4">
          {addons.map((addon) => (
            <form key={addon.id} action={updateAddonAction} className="border border-border p-5">
              <input type="hidden" name="id" value={addon.id} />
              <div className="grid gap-4 sm:grid-cols-[1.2fr_0.8fr_1fr_auto] sm:items-end">
                <Field label="Service name" htmlFor={`addon-name-${addon.id}`}>
                  <input id={`addon-name-${addon.id}`} name="name" defaultValue={addon.name} className={inputClass} />
                </Field>
                <Field label="Category" htmlFor={`addon-cat-${addon.id}`} hint="travel, stay, clinical, support">
                  <input id={`addon-cat-${addon.id}`} name="category" defaultValue={addon.category} className={inputClass} />
                </Field>
                <Field label="Sort order" htmlFor={`addon-order-${addon.id}`}>
                  <input id={`addon-order-${addon.id}`} name="sort_order" type="number" defaultValue={addon.sort_order} className={inputClass} />
                </Field>
                <label className="flex h-11 items-center gap-2 text-sm text-foreground">
                  <input type="checkbox" name="is_active" defaultChecked={addon.is_active} className="accent-[#c7a46a]" />
                  Active
                </label>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                <Field label="Description" htmlFor={`addon-desc-${addon.id}`}>
                  <input id={`addon-desc-${addon.id}`} name="description" defaultValue={addon.description ?? ''} className={inputClass} />
                </Field>
                <button type="submit" className="inline-flex h-11 items-center justify-center bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90">
                  Save service
                </button>
              </div>
            </form>
          ))}
        </div>
      </Panel>
    </>
  )
}

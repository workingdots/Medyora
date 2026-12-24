import { Field, SelectShell } from "@/components/forms/form-controls"
import { inputClass, selectClass, textareaClass } from "@/components/forms/field-styles"
import { SPECIALTY_CATEGORIES, type Specialty } from '@/lib/types'

export function SpecialtyFormFields({ specialty }: { specialty?: Partial<Specialty> }) {
  return (
    <div className="space-y-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Specialty name" htmlFor="sp-name" required>
          <input id="sp-name" name="name" required defaultValue={specialty?.name ?? ''} className={inputClass} />
        </Field>
        <Field label="Slug" htmlFor="sp-slug" hint="Public URL, e.g. /specialties/cardiology">
          <input id="sp-slug" name="slug" defaultValue={specialty?.slug ?? ''} className={inputClass} />
        </Field>
        <Field label="Category" htmlFor="sp-category" required>
          <SelectShell>
            <select id="sp-category" name="category" required defaultValue={specialty?.category ?? 'medical_surgical'} className={selectClass}>
              {SPECIALTY_CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </SelectShell>
        </Field>
        <Field label="Sort order" htmlFor="sp-order" hint="Lower numbers appear first in the directory">
          <input id="sp-order" name="sort_order" type="number" defaultValue={specialty?.sort_order ?? 100} className={inputClass} />
        </Field>
        <Field label="Tagline" htmlFor="sp-tagline" hint="One short line shown under the specialty name" className="sm:col-span-2">
          <input id="sp-tagline" name="tagline" defaultValue={specialty?.tagline ?? ''} className={inputClass} />
        </Field>
        <Field label="Description" htmlFor="sp-description" required className="sm:col-span-2">
          <textarea id="sp-description" name="description" required defaultValue={specialty?.description ?? ''} className={`${textareaClass} min-h-[130px]`} />
        </Field>
        <Field label="Conditions commonly seen" htmlFor="sp-conditions" hint="One per line" className="sm:col-span-1">
          <textarea id="sp-conditions" name="conditions" defaultValue={(specialty?.conditions ?? []).join('\n')} className={textareaClass} />
        </Field>
        <Field label="Services offered" htmlFor="sp-services" hint="One per line. Do not imply every department offers every procedure.">
          <textarea id="sp-services" name="services" defaultValue={(specialty?.services ?? []).join('\n')} className={textareaClass} />
        </Field>
      </div>
      <label className="flex items-center gap-3 text-sm text-foreground">
        <input type="checkbox" name="is_active" defaultChecked={specialty?.is_active ?? true} className="accent-[#c7a46a]" />
        Active — visible in the public specialty directory
      </label>
    </div>
  )
}

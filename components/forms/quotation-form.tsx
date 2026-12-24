'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Loader2 } from 'lucide-react'
import { Field, FormNotice } from "@/components/forms/form-controls"
import { inputClass, textareaClass } from "@/components/forms/field-styles"
import { SubmissionSuccess } from '@/components/forms/submission-success'
import { useSubmission } from '@/components/forms/use-submission'
import { usePackageSelection } from '@/components/packages/package-selection'
import { TRANSITION } from '@/lib/motion'
import type { ServiceAddon, ServicePackage } from '@/lib/types'
import { cn } from '@/lib/utils'

export function QuotationForm({
  packages,
  addons,
}: {
  packages: ServicePackage[]
  addons: ServiceAddon[]
}) {
  const selection = usePackageSelection()
  const [localPackageId, setLocalPackageId] = useState('')
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const { submitting, errors, message, reference, submit, reset } = useSubmission()

  const packageId = selection ? selection.selectedId : localPackageId
  const setPackageId = (id: string) => {
    if (selection) selection.select(id)
    else setLocalPackageId(id)
  }

  function toggleService(name: string) {
    setSelectedServices((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    )
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const ageValue = String(formData.get('age') ?? '').trim()

    await submit('/api/quotations', {
      full_name: formData.get('full_name') ?? '',
      country: formData.get('country') ?? '',
      email: formData.get('email') ?? '',
      whatsapp: formData.get('whatsapp') ?? '',
      age: ageValue === '' ? undefined : Number(ageValue),
      package_id: packageId,
      selected_services: selectedServices,
      treatment_context: formData.get('treatment_context') ?? '',
      website: formData.get('website') ?? '',
    })
  }

  if (reference) {
    return (
      <SubmissionSuccess
        reference={reference}
        title="Your quotation request has been received."
        onReset={() => {
          reset()
          setPackageId('')
          setSelectedServices([])
        }}
      >
        <p>
          A MEDYORA coordinator will prepare a personalised service quotation for the options you
          selected and respond using your contact details. Hospital treatment estimates are requested
          separately once the specialist has reviewed your case.
        </p>
      </SubmissionSuccess>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-10">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <fieldset>
        <legend>
          <span className="font-serif text-sm tracking-[0.2em] text-gold">01</span>
          <span className="ml-3 text-2xl">Choose a MEDYORA package</span>
        </legend>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Select one package if you would like a coordinated journey. MEDYORA does not publish fixed
          package prices; your coordinator prepares a personalised quotation based on the services you
          need.
        </p>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {packages.map((pkg) => {
            const active = packageId === pkg.id
            return (
              <motion.button
                type="button"
                key={pkg.id}
                aria-pressed={active}
                whileTap={{ scale: 0.99 }}
                transition={TRANSITION.fast}
                onClick={() => setPackageId(active ? '' : pkg.id)}
                className={cn(
                  'flex h-full flex-col border p-6 text-left transition-[border-color,background-color,box-shadow] duration-300',
                  active
                    ? 'border-gold bg-secondary shadow-[0_18px_40px_-28px_rgba(7,27,51,0.5)]'
                    : 'border-border hover:border-gold/60',
                )}
              >
                <span className="flex items-center justify-between">
                  <span className="eyebrow">{pkg.name}</span>
                  <span
                    className={cn(
                      'flex size-5 items-center justify-center border transition-colors duration-300',
                      active ? 'border-gold bg-gold text-primary' : 'border-border',
                    )}
                    aria-hidden="true"
                  >
                    <AnimatePresence initial={false}>
                      {active && (
                        <motion.span
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={TRANSITION.spring}
                          className="inline-flex"
                        >
                          <Check className="size-3.5" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </span>
                {pkg.tagline && (
                  <span className="mt-3 font-serif text-lg italic leading-snug text-muted-foreground">
                    {pkg.tagline}
                  </span>
                )}
                <span className="mt-4 text-sm leading-relaxed text-muted-foreground">{pkg.description}</span>
                <span className="mt-5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground">
                  {pkg.features.length} inclusions
                </span>
              </motion.button>
            )
          })}
        </div>
        <AnimatePresence initial={false}>
          {errors.package_id && (
            <motion.p
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-2 text-xs font-medium text-destructive"
            >
              {errors.package_id}
            </motion.p>
          )}
        </AnimatePresence>
      </fieldset>

      <fieldset className="border-t border-border pt-10">
        <legend>
          <span className="font-serif text-sm tracking-[0.2em] text-gold">02</span>
          <span className="ml-3 text-2xl">Add individual services</span>
        </legend>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Optional. Choose only the services you need — you can combine them with a package or request
          them on their own.
        </p>
        <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
          <motion.span
            key={selectedServices.length}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={TRANSITION.fast}
            className="inline-block"
          >
            {selectedServices.length === 0
              ? 'No individual services selected'
              : `${selectedServices.length} ${selectedServices.length === 1 ? 'service' : 'services'} selected`}
          </motion.span>
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {addons.map((addon) => {
            const active = selectedServices.includes(addon.name)
            return (
              <label
                key={addon.id}
                className={cn(
                  'flex cursor-pointer items-start gap-3 border p-4 transition-[border-color,background-color] duration-300',
                  active ? 'border-gold bg-secondary' : 'border-border hover:border-gold/60',
                )}
              >
                <input
                  type="checkbox"
                  name="selected_services"
                  value={addon.name}
                  checked={active}
                  onChange={() => toggleService(addon.name)}
                  className="mt-1 accent-[#c7a46a]"
                />
                <span>
                  <span className="block text-sm font-medium text-foreground">{addon.name}</span>
                  {addon.description && (
                    <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{addon.description}</span>
                  )}
                </span>
              </label>
            )
          })}
        </div>
        {errors.selected_services && (
          <p role="alert" className="mt-3 text-xs font-medium text-destructive">
            {errors.selected_services}
          </p>
        )}
      </fieldset>

      <fieldset className="space-y-6 border-t border-border pt-10">
        <legend>
          <span className="font-serif text-sm tracking-[0.2em] text-gold">03</span>
          <span className="ml-3 text-2xl">Your details</span>
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" htmlFor="quo-name" required error={errors.full_name}>
            <input id="quo-name" name="full_name" required autoComplete="name" className={inputClass} aria-invalid={Boolean(errors.full_name)} />
          </Field>
          <Field label="Country of residence" htmlFor="quo-country" required error={errors.country}>
            <input id="quo-country" name="country" required autoComplete="country-name" className={inputClass} aria-invalid={Boolean(errors.country)} />
          </Field>
          <Field label="Email" htmlFor="quo-email" required error={errors.email}>
            <input id="quo-email" name="email" type="email" required autoComplete="email" className={inputClass} aria-invalid={Boolean(errors.email)} />
          </Field>
          <Field label="WhatsApp number" htmlFor="quo-whatsapp" required error={errors.whatsapp} hint="Include your country code.">
            <input id="quo-whatsapp" name="whatsapp" type="tel" required autoComplete="tel" className={inputClass} aria-invalid={Boolean(errors.whatsapp)} />
          </Field>
          <Field label="Age" htmlFor="quo-age" error={errors.age} hint="Optional">
            <input id="quo-age" name="age" type="number" inputMode="numeric" min={0} max={120} className={inputClass} />
          </Field>
        </div>

        <Field
          label="Anything else we should know?"
          htmlFor="quo-context"
          error={errors.treatment_context}
          hint="Treatment you are considering, number of travellers, preferred dates or special requirements."
        >
          <textarea id="quo-context" name="treatment_context" maxLength={2000} className={textareaClass} />
        </Field>

        <p className="text-xs leading-relaxed text-muted-foreground">
          By submitting, you agree that MEDYORA may contact you about this request as described in the{' '}
          <Link href="/privacy" className="font-medium text-foreground underline underline-offset-4 hover:text-gold">
            privacy notice
          </Link>
          . Hospital treatment charges are separate from MEDYORA service packages.
        </p>
      </fieldset>

      {message && !errors.selected_services && <FormNotice tone="error">{message}</FormNotice>}

      <div className="flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
          Package and service pricing is quoted individually. Nothing is charged through this form.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="group inline-flex h-12 items-center justify-center gap-2 bg-primary px-8 text-[12px] font-semibold uppercase tracking-[0.18em] text-primary-foreground transition-all duration-300 hover:bg-primary/90 active:scale-[0.98] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Sending request
            </>
          ) : (
            <>
              Request quotation
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </div>
    </form>
  )
}

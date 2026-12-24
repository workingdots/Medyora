'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { Field, FormNotice, SelectShell } from "@/components/forms/form-controls"
import { inputClass, selectClass, textareaClass } from "@/components/forms/field-styles"
import { SubmissionSuccess } from '@/components/forms/submission-success'
import { useSubmission } from '@/components/forms/use-submission'
import type { DoctorOption, SpecialtyOption } from '@/components/forms/appointment-form'
import { TRAVEL_ASSISTANCE_OPTIONS } from '@/lib/validation'

export function EnquiryForm({
  specialties,
  doctors,
  defaultSpecialtySlug = '',
  defaultDoctorSlug = '',
}: {
  specialties: SpecialtyOption[]
  doctors: DoctorOption[]
  defaultSpecialtySlug?: string
  defaultDoctorSlug?: string
}) {
  const initialDoctor = doctors.find((doctor) => doctor.slug === defaultDoctorSlug) ?? null
  const [specialtySlug, setSpecialtySlug] = useState(
    defaultSpecialtySlug || initialDoctor?.specialtySlugs[0] || '',
  )
  const [doctorSlug, setDoctorSlug] = useState(initialDoctor?.slug ?? '')
  const [contactMethod, setContactMethod] = useState<'whatsapp' | 'email' | 'phone'>('whatsapp')
  const { submitting, errors, message, reference, submit, reset } = useSubmission()

  const filteredDoctors = useMemo(() => {
    if (!specialtySlug) return []
    return doctors.filter((doctor) => doctor.specialtySlugs.includes(specialtySlug))
  }, [doctors, specialtySlug])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const specialty = specialties.find((item) => item.slug === specialtySlug)
    const doctor = filteredDoctors.find((item) => item.slug === doctorSlug)
    const ageValue = String(formData.get('age') ?? '').trim()
    const travel = formData
      .getAll('travel_assistance')
      .filter((value): value is string => typeof value === 'string')

    await submit('/api/enquiries', {
      full_name: formData.get('full_name') ?? '',
      country: formData.get('country') ?? '',
      email: formData.get('email') ?? '',
      whatsapp: formData.get('whatsapp') ?? '',
      age: ageValue === '' ? undefined : Number(ageValue),
      specialty_id: specialty?.id,
      doctor_id: doctor?.id,
      treatment_enquiry: formData.get('treatment_enquiry') ?? '',
      travel_assistance: travel,
      preferred_contact_method: contactMethod,
      consent_privacy: formData.get('consent_privacy') === 'on',
      website: formData.get('website') ?? '',
    })
  }

  if (reference) {
    return (
      <SubmissionSuccess reference={reference} title="Thank you — your enquiry is with us." onReset={reset}>
        <p>
          A MEDYORA patient coordinator will read your enquiry personally and reply using your
          preferred contact method. Please quote your reference number in any follow-up.
        </p>
      </SubmissionSuccess>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="enq-name" required error={errors.full_name}>
          <input id="enq-name" name="full_name" required autoComplete="name" className={inputClass} aria-invalid={Boolean(errors.full_name)} />
        </Field>
        <Field label="Country of residence" htmlFor="enq-country" required error={errors.country}>
          <input id="enq-country" name="country" required autoComplete="country-name" className={inputClass} aria-invalid={Boolean(errors.country)} />
        </Field>
        <Field label="Email" htmlFor="enq-email" required error={errors.email}>
          <input id="enq-email" name="email" type="email" required autoComplete="email" className={inputClass} aria-invalid={Boolean(errors.email)} />
        </Field>
        <Field label="WhatsApp number" htmlFor="enq-whatsapp" required error={errors.whatsapp} hint="Include your country code.">
          <input id="enq-whatsapp" name="whatsapp" type="tel" required autoComplete="tel" className={inputClass} aria-invalid={Boolean(errors.whatsapp)} />
        </Field>
        <Field label="Age" htmlFor="enq-age" error={errors.age} hint="Optional">
          <input id="enq-age" name="age" type="number" inputMode="numeric" min={0} max={120} className={inputClass} />
        </Field>
        <Field label="Medical specialty" htmlFor="enq-specialty" error={errors.specialty_id} hint="Optional">
          <SelectShell>
            <select
              id="enq-specialty"
              name="specialty_id"
              value={specialtySlug}
              onChange={(event) => {
                setSpecialtySlug(event.target.value)
                setDoctorSlug('')
              }}
              className={selectClass}
            >
              <option value="">Not sure yet</option>
              {specialties.map((specialty) => (
                <option key={specialty.id} value={specialty.slug}>
                  {specialty.name}
                </option>
              ))}
            </select>
          </SelectShell>
        </Field>
        <Field label="Preferred doctor" htmlFor="enq-doctor" error={errors.doctor_id} className="sm:col-span-2" hint="Optional — select a specialty to list its doctors.">
          <SelectShell>
            <select
              id="enq-doctor"
              name="doctor_id"
              value={doctorSlug}
              disabled={!specialtySlug}
              onChange={(event) => setDoctorSlug(event.target.value)}
              className={selectClass}
            >
              <option value="">Any available specialist</option>
              {filteredDoctors.map((doctor) => (
                <option key={doctor.id} value={doctor.slug}>
                  {doctor.full_name}
                  {doctor.designation ? ` — ${doctor.designation}` : ''}
                </option>
              ))}
            </select>
          </SelectShell>
        </Field>
      </div>

      <Field
        label="Treatment enquiry"
        htmlFor="enq-treatment"
        required
        error={errors.treatment_enquiry}
        hint="Tell us what you would like help with, and what you have already been told by local doctors."
      >
        <textarea
          id="enq-treatment"
          name="treatment_enquiry"
          required
          maxLength={2000}
          className={textareaClass}
          aria-invalid={Boolean(errors.treatment_enquiry)}
        />
      </Field>

      <fieldset>
        <legend className="field-label mb-3">Travel assistance requirements</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {TRAVEL_ASSISTANCE_OPTIONS.map((option) => (
            <label key={option} className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground">
              <input type="checkbox" name="travel_assistance" value={option} className="mt-1 accent-[#c7a46a]" />
              {option}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="field-label mb-3">Preferred contact method</legend>
        <div className="flex flex-wrap gap-3">
          {(
            [
              { value: 'whatsapp', label: 'WhatsApp' },
              { value: 'email', label: 'Email' },
              { value: 'phone', label: 'Phone call' },
            ] as const
          ).map((option) => (
            <label
              key={option.value}
              className={`flex cursor-pointer items-center gap-2 border px-4 py-2.5 text-sm transition-colors ${
                contactMethod === option.value ? 'border-gold bg-secondary' : 'border-border hover:border-gold/60'
              }`}
            >
              <input
                type="radio"
                name="preferred_contact_method"
                value={option.value}
                checked={contactMethod === option.value}
                onChange={() => setContactMethod(option.value as 'whatsapp' | 'email' | 'phone')}
                className="accent-[#c7a46a]"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
          <input type="checkbox" name="consent_privacy" required className="mt-1 accent-[#c7a46a]" />
          <span>
            I consent to MEDYORA storing and processing my details to respond to this enquiry, as
            described in the{' '}
            <Link href="/privacy" className="font-medium text-foreground underline underline-offset-4 hover:text-gold">
              privacy notice
            </Link>
            .
          </span>
        </label>
        {errors.consent_privacy && (
          <p role="alert" className="mt-2 text-xs font-medium text-destructive">
            {errors.consent_privacy}
          </p>
        )}
      </div>

      {message && <FormNotice tone="error">{message}</FormNotice>}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-12 w-full items-center justify-center gap-2 bg-primary px-8 text-[12px] font-semibold uppercase tracking-[0.18em] text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60 sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Sending enquiry
          </>
        ) : (
          <>
            Send enquiry
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  )
}

'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react'
import { Field, FormNotice, SelectShell } from "@/components/forms/form-controls"
import { inputClass, selectClass, textareaClass } from "@/components/forms/field-styles"
import { StepProgress, StepTransition } from '@/components/forms/multi-step'
import { SubmissionSuccess } from '@/components/forms/submission-success'
import { useSubmission } from '@/components/forms/use-submission'
import { firstErrorField, validatePatientDetails } from '@/components/forms/validation'
import { cn } from '@/lib/utils'

export type DoctorOption = {
  id: string
  slug: string
  full_name: string
  specialtySlugs: string[]
  designation: string | null
}

export type SpecialtyOption = { id: string; slug: string; name: string }

const TIME_OPTIONS = [
  'Morning (9:00 – 12:00)',
  'Afternoon (12:00 – 16:00)',
  'Evening (16:00 – 19:00)',
  'Flexible — coordinator to advise',
]

const STEPS = [
  { title: 'Care needed' },
  { title: 'Preferred appointment' },
  { title: 'Your details' },
]

const STEP_FIELDS = [
  ['specialty_id', 'doctor_id'],
  ['preferred_date', 'preferred_time', 'consultation_type'],
  [
    'full_name',
    'country',
    'email',
    'whatsapp',
    'age',
    'gender',
    'medical_enquiry',
    'consent_privacy',
    'website',
  ],
]

const FIELD_IDS: Record<string, string> = {
  specialty_id: 'specialty_id',
  doctor_id: 'doctor_id',
  preferred_date: 'preferred_date',
  preferred_time: 'preferred_time',
  full_name: 'full_name',
  country: 'country',
  email: 'email',
  whatsapp: 'whatsapp',
  age: 'age',
  gender: 'gender',
  medical_enquiry: 'medical_enquiry',
}

export function AppointmentForm({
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
  const initialSpecialtySlug =
    defaultSpecialtySlug || initialDoctor?.specialtySlugs[0] || ''

  const makeInitialValues = () => ({
    specialtySlug: initialSpecialtySlug,
    doctorSlug: initialDoctor?.slug ?? '',
    preferredDate: '',
    preferredTime: TIME_OPTIONS[0],
    consultationType: 'in_person' as 'in_person' | 'video',
    fullName: '',
    country: '',
    email: '',
    whatsapp: '',
    age: '',
    gender: '',
    medicalEnquiry: '',
    consent: false,
    website: '',
  })

  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const [values, setValues] = useState(makeInitialValues)
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({})
  const headingRef = useRef<HTMLHeadingElement>(null)
  const mounted = useRef(false)
  const { submitting, errors: serverErrors, message, reference, submit, reset } = useSubmission()

  const errors = { ...serverErrors, ...clientErrors }

  const errorKeyByValueKey: Partial<Record<keyof typeof values, string>> = {
    specialtySlug: 'specialty_id',
    doctorSlug: 'doctor_id',
    preferredDate: 'preferred_date',
    preferredTime: 'preferred_time',
    fullName: 'full_name',
    country: 'country',
    email: 'email',
    whatsapp: 'whatsapp',
    age: 'age',
    gender: 'gender',
    medicalEnquiry: 'medical_enquiry',
    consent: 'consent_privacy',
  }

  const filteredDoctors = useMemo(() => {
    if (!values.specialtySlug) return []
    return doctors.filter((doctor) => doctor.specialtySlugs.includes(values.specialtySlug))
  }, [doctors, values.specialtySlug])

  const today = new Date().toISOString().slice(0, 10)

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    headingRef.current?.focus({ preventScroll: true })
  }, [step])

  function clearClientError(fieldKey: string) {
    setClientErrors((current) => {
      if (!current[fieldKey]) return current
      const next = { ...current }
      delete next[fieldKey]
      return next
    })
  }

  function setValue<K extends keyof typeof values>(key: K, value: (typeof values)[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    const errorKey = errorKeyByValueKey[key]
    if (errorKey) clearClientError(errorKey)
  }

  function validateStep(index: number): Record<string, string> {
    if (index === 0) {
      return values.specialtySlug ? {} : { specialty_id: 'Select a specialty' }
    }
    if (index === 1) return {}
    return validatePatientDetails({
      full_name: values.fullName,
      country: values.country,
      email: values.email,
      whatsapp: values.whatsapp,
      age: values.age,
      consent_privacy: values.consent,
    })
  }

  function focusFirstError(stepIndex: number, stepErrors: Record<string, string>) {
    const field = firstErrorField(stepErrors, STEP_FIELDS[stepIndex])
    if (!field) return
    const id = FIELD_IDS[field]
    if (!id) return
    requestAnimationFrame(() => document.getElementById(id)?.focus())
  }

  function goTo(target: number, dir: number) {
    setDirection(dir)
    setStep(target)
    setClientErrors({})
  }

  function goNext() {
    const stepErrors = validateStep(step)
    setClientErrors(stepErrors)
    if (Object.keys(stepErrors).length > 0) {
      focusFirstError(step, stepErrors)
      return
    }
    goTo(Math.min(STEPS.length - 1, step + 1), 1)
  }

  function goBack() {
    if (step === 0) return
    goTo(step - 1, -1)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step < STEPS.length - 1) {
      goNext()
      return
    }

    const stepErrors = validateStep(step)
    setClientErrors(stepErrors)
    if (Object.keys(stepErrors).length > 0) {
      focusFirstError(step, stepErrors)
      return
    }

    const specialty = specialties.find((item) => item.slug === values.specialtySlug)
    const doctor = filteredDoctors.find((item) => item.slug === values.doctorSlug)
    const ageValue = values.age.trim()

    const result = await submit('/api/appointments', {
      full_name: values.fullName,
      country: values.country,
      email: values.email,
      whatsapp: values.whatsapp,
      age: ageValue === '' ? undefined : Number(ageValue),
      gender: values.gender,
      specialty_id: specialty?.id ?? '',
      doctor_id: doctor?.id,
      preferred_date: values.preferredDate,
      preferred_time: values.preferredTime,
      consultation_type: values.consultationType,
      medical_enquiry: values.medicalEnquiry,
      consent_privacy: values.consent,
      website: values.website,
    })

    if (!result.ok) {
      const errorStep = STEP_FIELDS.findIndex((fields) =>
        fields.some((field) => result.errors[field]),
      )
      if (errorStep >= 0) {
        if (errorStep !== step) {
          setDirection(errorStep < step ? -1 : 1)
          setStep(errorStep)
        }
        focusFirstError(errorStep, result.errors)
      }
    }
  }

  function handleReset() {
    reset()
    setClientErrors({})
    setValues(makeInitialValues())
    setDirection(-1)
    setStep(0)
  }

  if (reference) {
    return (
      <SubmissionSuccess
        reference={reference}
        title="Your appointment request has been received."
        onReset={handleReset}
      >
        <p>
          A MEDYORA patient coordinator will review your request, confirm the doctor&apos;s
          availability with the hospital and contact you on WhatsApp or email. This request is not
          yet a confirmed appointment.
        </p>
        <p className="mt-3">
          Please keep your reference number handy in any follow-up conversation.
        </p>
      </SubmissionSuccess>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <input
        type="text"
        name="website"
        value={values.website}
        onChange={(event) => setValue('website', event.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <StepProgress steps={STEPS} current={step} />

      <StepTransition stepKey={step} direction={direction}>
        {step === 0 && (
          <fieldset className="space-y-6">
            <legend className="sr-only">Care needed</legend>
            <h2 ref={headingRef} tabIndex={-1} className="flex items-baseline gap-3 outline-none">
              <span className="font-serif text-sm tracking-[0.2em] text-gold">01</span>
              <span className="text-2xl">Care needed</span>
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Medical specialty" htmlFor="specialty_id" required error={errors.specialty_id}>
                <SelectShell>
                  <select
                    id="specialty_id"
                    name="specialty_id"
                    required
                    value={values.specialtySlug}
                    aria-invalid={Boolean(errors.specialty_id)}
                    onChange={(event) => {
                      const slug = event.target.value
                      setValues((current) => ({ ...current, specialtySlug: slug, doctorSlug: '' }))
                      clearClientError('specialty_id')
                      clearClientError('doctor_id')
                    }}
                    className={selectClass}
                  >
                    <option value="">Select a specialty</option>
                    {specialties.map((specialty) => (
                      <option key={specialty.id} value={specialty.slug}>
                        {specialty.name}
                      </option>
                    ))}
                  </select>
                </SelectShell>
              </Field>

              <Field
                label="Preferred doctor"
                htmlFor="doctor_id"
                error={errors.doctor_id}
                hint={
                  values.specialtySlug
                    ? 'Optional — leave blank if you would like our coordinator to recommend a specialist.'
                    : 'Select a specialty first to see the doctors listed under it.'
                }
              >
                <SelectShell>
                  <select
                    id="doctor_id"
                    name="doctor_id"
                    value={values.doctorSlug}
                    disabled={!values.specialtySlug}
                    aria-invalid={Boolean(errors.doctor_id)}
                    onChange={(event) => setValue('doctorSlug', event.target.value)}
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

            {values.specialtySlug && filteredDoctors.length === 0 && (
              <FormNotice>
                No individual doctor is currently listed under this specialty. Continue and a
                coordinator will identify the appropriate specialist for your case.
              </FormNotice>
            )}
          </fieldset>
        )}

        {step === 1 && (
          <fieldset className="space-y-6">
            <legend className="sr-only">Preferred appointment</legend>
            <h2 ref={headingRef} tabIndex={-1} className="flex items-baseline gap-3 outline-none">
              <span className="font-serif text-sm tracking-[0.2em] text-gold">02</span>
              <span className="text-2xl">Preferred appointment</span>
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Preferred date"
                htmlFor="preferred_date"
                error={errors.preferred_date}
                hint="Optional — availability is confirmed by the hospital."
              >
                <input
                  id="preferred_date"
                  name="preferred_date"
                  type="date"
                  min={today}
                  value={values.preferredDate}
                  onChange={(event) => setValue('preferredDate', event.target.value)}
                  aria-invalid={Boolean(errors.preferred_date)}
                  className={inputClass}
                />
              </Field>
              <Field label="Preferred time" htmlFor="preferred_time" error={errors.preferred_time}>
                <SelectShell>
                  <select
                    id="preferred_time"
                    name="preferred_time"
                    value={values.preferredTime}
                    onChange={(event) => setValue('preferredTime', event.target.value)}
                    className={selectClass}
                  >
                    {TIME_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </SelectShell>
              </Field>
            </div>

            <div>
              <p className="field-label mb-2">Consultation type</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    { value: 'in_person', title: 'In-person consultation', body: 'Meet the specialist at the hospital in Mangalore.' },
                    { value: 'video', title: 'Online video consultation', body: 'Speak with the specialist from your home country first.' },
                  ] as const
                ).map((option) => (
                  <label
                    key={option.value}
                    className={cn(
                      'flex cursor-pointer gap-3 border p-4 transition-[border-color,background-color,box-shadow] duration-300',
                      values.consultationType === option.value
                        ? 'border-gold bg-secondary shadow-[0_14px_34px_-26px_rgba(7,27,51,0.5)]'
                        : 'border-border hover:border-gold/60',
                    )}
                  >
                    <input
                      type="radio"
                      name="consultation_type"
                      value={option.value}
                      checked={values.consultationType === option.value}
                      onChange={() => setValue('consultationType', option.value)}
                      className="mt-1 accent-[#c7a46a]"
                    />
                    <span>
                      <span className="block text-sm font-medium text-foreground">{option.title}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{option.body}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </fieldset>
        )}

        {step === 2 && (
          <fieldset className="space-y-6">
            <legend className="sr-only">Your details</legend>
            <h2 ref={headingRef} tabIndex={-1} className="flex items-baseline gap-3 outline-none">
              <span className="font-serif text-sm tracking-[0.2em] text-gold">03</span>
              <span className="text-2xl">Your details</span>
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" htmlFor="full_name" required error={errors.full_name}>
                <input
                  id="full_name"
                  name="full_name"
                  required
                  autoComplete="name"
                  value={values.fullName}
                  onChange={(event) => setValue('fullName', event.target.value)}
                  className={inputClass}
                  aria-invalid={Boolean(errors.full_name)}
                />
              </Field>
              <Field label="Country of residence" htmlFor="country" required error={errors.country}>
                <input
                  id="country"
                  name="country"
                  required
                  autoComplete="country-name"
                  value={values.country}
                  onChange={(event) => setValue('country', event.target.value)}
                  className={inputClass}
                  aria-invalid={Boolean(errors.country)}
                />
              </Field>
              <Field label="Email" htmlFor="email" required error={errors.email}>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={values.email}
                  onChange={(event) => setValue('email', event.target.value)}
                  className={inputClass}
                  aria-invalid={Boolean(errors.email)}
                />
              </Field>
              <Field
                label="WhatsApp number"
                htmlFor="whatsapp"
                required
                error={errors.whatsapp}
                hint="Include your country code, e.g. +971 50 123 4567"
              >
                <input
                  id="whatsapp"
                  name="whatsapp"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={values.whatsapp}
                  onChange={(event) => setValue('whatsapp', event.target.value)}
                  className={inputClass}
                  aria-invalid={Boolean(errors.whatsapp)}
                />
              </Field>
              <Field label="Age" htmlFor="age" error={errors.age} hint="Optional">
                <input
                  id="age"
                  name="age"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={120}
                  value={values.age}
                  onChange={(event) => setValue('age', event.target.value)}
                  className={inputClass}
                  aria-invalid={Boolean(errors.age)}
                />
              </Field>
              <Field label="Gender" htmlFor="gender" error={errors.gender} hint="Optional">
                <SelectShell>
                  <select
                    id="gender"
                    name="gender"
                    value={values.gender}
                    onChange={(event) => setValue('gender', event.target.value)}
                    className={selectClass}
                  >
                    <option value="">Prefer not to say</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </SelectShell>
              </Field>
            </div>

            <Field
              label="Brief medical enquiry"
              htmlFor="medical_enquiry"
              error={errors.medical_enquiry}
              hint="Share your main concern, duration, and any diagnosis you already have. Please do not include identity numbers or payment details."
            >
              <textarea
                id="medical_enquiry"
                name="medical_enquiry"
                maxLength={2000}
                value={values.medicalEnquiry}
                onChange={(event) => setValue('medicalEnquiry', event.target.value)}
                className={textareaClass}
                aria-invalid={Boolean(errors.medical_enquiry)}
              />
            </Field>

            <div>
              <label className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                <input
                  type="checkbox"
                  name="consent_privacy"
                  required
                  checked={values.consent}
                  onChange={(event) => setValue('consent', event.target.checked)}
                  aria-invalid={Boolean(errors.consent_privacy)}
                  className="mt-1 accent-[#c7a46a]"
                />
                <span>
                  I consent to MEDYORA storing and processing my details for the purpose of coordinating
                  this request, as described in the{' '}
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
          </fieldset>
        )}
      </StepTransition>

      {message && <FormNotice tone="error">{message}</FormNotice>}

      <div className="flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
          {step === STEPS.length - 1
            ? 'Submitting this form sends an appointment request. It becomes a confirmed appointment only after the hospital confirms the schedule with MEDYORA.'
            : `Step ${step + 1} of ${STEPS.length}. Your answers are kept as you move between steps.`}
        </p>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
          {step > 0 && (
            <button
              type="button"
              onClick={goBack}
              disabled={submitting}
              className="group inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap border border-border px-6 text-[12px] font-semibold uppercase tracking-[0.18em] text-foreground transition-all duration-300 hover:border-gold hover:text-gold active:scale-[0.98] disabled:opacity-60"
            >
              <ArrowLeft
                className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              Back
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button
              type="submit"
              className="group inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap bg-primary px-8 text-[12px] font-semibold uppercase tracking-[0.18em] text-primary-foreground transition-all duration-300 hover:bg-primary/90 active:scale-[0.98]"
            >
              Continue
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="group inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap bg-primary px-8 text-[12px] font-semibold uppercase tracking-[0.18em] text-primary-foreground transition-all duration-300 hover:bg-primary/90 active:scale-[0.98] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Sending request
                </>
              ) : (
                <>
                  Submit request
                  <ArrowRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </form>
  )
}

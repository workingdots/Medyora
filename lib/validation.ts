import { z } from 'zod'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const TRAVEL_ASSISTANCE_OPTIONS = [
  'Airport pickup coordination',
  'Accommodation arrangements',
  'Local transportation',
  'Food and dietary coordination',
  'Language assistance',
  'Travel documentation and visa guidance',
  'Family and accompanying-person support',
] as const

export const CONTACT_METHODS = ['whatsapp', 'email', 'phone'] as const

const optionalText = (max: number) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z.string().trim().max(max).optional(),
  )

const optionalEmail = z.string().trim().toLowerCase().max(200).regex(EMAIL_PATTERN, 'Enter a valid email address')

const phone = z
  .string()
  .trim()
  .transform((value) => value.replace(/\s+/g, ' '))
  .refine((value) => /^\+?[\d()\-\s]{7,22}$/.test(value), 'Enter a valid WhatsApp number with country code')
  .refine((value) => value.replace(/\D/g, '').length >= 7, 'Enter a valid WhatsApp number with country code')

const optionalAge = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : value),
  z.coerce
    .number()
    .int('Age must be a whole number')
    .min(0, 'Age cannot be negative')
    .max(120, 'Enter a valid age')
    .optional(),
)

const optionalUuid = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : value),
  z.string().regex(UUID_PATTERN, 'Invalid selection').optional(),
)

const optionalDate = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : value),
  z
    .string()
    .regex(DATE_PATTERN, 'Use the date picker')
    .refine((value) => !Number.isNaN(new Date(`${value}T00:00:00`).getTime()), 'Invalid date')
    .optional(),
)

const honeypot = z
  .string()
  .max(200)
  .optional()
  .refine((value) => !value, 'Submission blocked')

const patientBase = z.object({
  full_name: z.string().trim().min(2, 'Enter your full name').max(120),
  country: z.string().trim().min(2, 'Enter your country of residence').max(80),
  email: optionalEmail,
  whatsapp: phone,
  age: optionalAge,
  website: honeypot,
})

export const appointmentRequestSchema = patientBase.extend({
  specialty_id: z.string().regex(UUID_PATTERN, 'Select a specialty'),
  doctor_id: optionalUuid,
  preferred_date: optionalDate,
  preferred_time: optionalText(60),
  consultation_type: z.enum(['in_person', 'video']),
  medical_enquiry: optionalText(2000),
  gender: optionalText(40),
  consent_privacy: z.literal(true, { message: 'Please consent to the privacy policy to continue' }),
})

export const videoConsultationSchema = patientBase.extend({
  specialty_id: optionalUuid,
  doctor_id: optionalUuid,
  consultation_phase: z.enum(['pre_treatment', 'post_treatment']),
  preferred_date: optionalDate,
  preferred_time: optionalText(60),
  time_zone: optionalText(80),
  medical_notes: optionalText(2000),
  consent_privacy: z.literal(true, { message: 'Please consent to the privacy policy to continue' }),
})

export const enquirySchema = patientBase.extend({
  specialty_id: optionalUuid,
  doctor_id: optionalUuid,
  treatment_enquiry: z
    .string()
    .trim()
    .min(10, 'Tell us briefly about the treatment you are enquiring about')
    .max(2000),
  travel_assistance: z.array(z.enum(TRAVEL_ASSISTANCE_OPTIONS)).max(TRAVEL_ASSISTANCE_OPTIONS.length).optional(),
  preferred_contact_method: z.enum(CONTACT_METHODS),
  consent_privacy: z.literal(true, { message: 'Please consent to the privacy policy to continue' }),
})

export const quotationSchema = patientBase.extend({
  package_id: optionalUuid,
  selected_services: z.array(z.string().trim().min(2).max(80)).max(30).optional(),
  treatment_context: optionalText(2000),
})

export type AppointmentRequestInput = z.infer<typeof appointmentRequestSchema>
export type VideoConsultationInput = z.infer<typeof videoConsultationSchema>
export type EnquiryInput = z.infer<typeof enquirySchema>
export type QuotationInput = z.infer<typeof quotationSchema>

/** Turns a Zod error into a field -> message map for form responses. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form'
    if (!result[key]) result[key] = issue.message
  }
  return result
}

/** Client-side mirrors of the server validation rules in lib/validation.ts. */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_PATTERN = /^\+?[\d()\-\s]{7,22}$/

export type PatientDetailsInput = {
  full_name: string
  country: string
  email: string
  whatsapp: string
  age: string
  consent_privacy: boolean
}

/**
 * Validates the shared "your details" step. Keys match the server field
 * names so validation messages land on the right inputs from either source.
 */
export function validatePatientDetails(input: PatientDetailsInput): Record<string, string> {
  const errors: Record<string, string> = {}

  if (input.full_name.trim().length < 2) errors.full_name = 'Enter your full name'
  if (input.country.trim().length < 2) errors.country = 'Enter your country of residence'
  if (!EMAIL_PATTERN.test(input.email.trim())) errors.email = 'Enter a valid email address'

  const whatsapp = input.whatsapp.trim()
  if (!PHONE_PATTERN.test(whatsapp) || whatsapp.replace(/\D/g, '').length < 7) {
    errors.whatsapp = 'Enter a valid WhatsApp number with country code'
  }

  const age = input.age.trim()
  if (age !== '') {
    const parsed = Number(age)
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 120) {
      errors.age = 'Enter a valid age'
    }
  }

  if (!input.consent_privacy) {
    errors.consent_privacy = 'Please consent to the privacy policy to continue'
  }

  return errors
}

export function firstErrorField(errors: Record<string, string>, fields: string[]) {
  return fields.find((field) => errors[field])
}

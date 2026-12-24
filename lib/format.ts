import { randomBytes } from 'node:crypto'

export function formatDate(value: string | null | undefined, withTime = false) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    timeZone: 'Asia/Kolkata',
  }).format(date)
}

export function formatPreferredDate(value: string | null | undefined) {
  if (!value) return 'Flexible'
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

/** Human-friendly enquiry reference, e.g. MED-APT-7KQ2M9. */
export function buildReference(prefix: 'APT' | 'VID' | 'ENQ' | 'QUO') {
  const token = randomBytes(4).toString('hex').toUpperCase().slice(0, 6)
  return `MED-${prefix}-${token}`
}

export function initials(name: string) {
  return name
    .replace(/^(dr\.?|mr\.?|mrs\.?|ms\.?|prof\.?)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export function phoneToWhatsappHref(value: string) {
  const digits = value.replace(/[^\d]/g, '')
  return digits.length >= 8 ? `https://wa.me/${digits}` : null
}

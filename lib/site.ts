export const BRAND = {
  name: 'MEDYORA',
  tagline: 'World-Class Healthcare. Personalized Journeys.',
  location: 'Mangalore, Karnataka, India',
} as const

export const MAIN_NAV = [
  { href: '/specialties', label: 'Specialties' },
  { href: '/doctors', label: 'Find a Doctor' },
  { href: '/why-medyora', label: 'Why MEDYORA' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const

export const SERVICE_NAV = [
  {
    href: '/patient-assistance',
    label: 'Patient Assistance',
    description: 'Coordination before arrival, during treatment and after discharge.',
  },
  {
    href: '/video-consultation',
    label: 'Video Consultation',
    description: 'One-to-one consultations before and after your journey.',
  },
  {
    href: '/travel-accommodation',
    label: 'Travel & Accommodation',
    description: 'Airport pickup, stays, transport and local support.',
  },
  {
    href: '/packages',
    label: 'Packages & Estimates',
    description: 'MEDYORA service packages and treatment estimate requests.',
  },
] as const

export const FOOTER_EXPLORE = [
  { href: '/specialties', label: 'Medical Specialties' },
  { href: '/doctors', label: 'Find Your Doctor' },
  { href: '/why-medyora', label: 'Why MEDYORA' },
  { href: '/about', label: 'About Us' },
] as const

export const FOOTER_JOURNEY = [
  { href: '/patient-assistance', label: 'Patient Assistance' },
  { href: '/video-consultation', label: 'Video Consultation' },
  { href: '/appointment', label: 'Request an Appointment' },
  { href: '/travel-accommodation', label: 'Travel & Accommodation' },
  { href: '/packages', label: 'Packages & Estimates' },
] as const

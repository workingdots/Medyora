export type SpecialtyCategory = 'medical_surgical' | 'super_specialty' | 'ancillary'

export const SPECIALTY_CATEGORIES: { value: SpecialtyCategory; label: string; blurb: string }[] = [
  {
    value: 'medical_surgical',
    label: 'Medical & Surgical',
    blurb: 'Core departments for diagnosis, medical management and surgery.',
  },
  {
    value: 'super_specialty',
    label: 'Super Specialties',
    blurb: 'Advanced specialist care for heart, kidney, brain, cancer and more.',
  },
  {
    value: 'ancillary',
    label: 'Ancillary Services',
    blurb: 'Supporting services that complete the treatment and recovery journey.',
  },
]

export const SPECIALTY_CATEGORY_LABEL: Record<SpecialtyCategory, string> = {
  medical_surgical: 'Medical & Surgical',
  super_specialty: 'Super Specialties',
  ancillary: 'Ancillary Services',
}

export type PublicationStatus = 'draft' | 'pending_verification' | 'published' | 'deactivated'

export const PUBLICATION_STATUS_LABEL: Record<PublicationStatus, string> = {
  draft: 'Draft',
  pending_verification: 'Pending verification',
  published: 'Published',
  deactivated: 'Deactivated',
}

export interface Specialty {
  id: string
  slug: string
  name: string
  category: SpecialtyCategory
  tagline: string | null
  description: string
  conditions: string[]
  services: string[]
  sort_order: number
  is_active: boolean
}

export interface DoctorSpecialtyRef {
  id: string
  slug: string
  name: string
  category: SpecialtyCategory
  is_primary: boolean
}

export interface Doctor {
  id: string
  doctor_code: string | null
  slug: string
  full_name: string
  photo_url: string | null
  department: string | null
  subspecialty: string | null
  designation: string | null
  qualifications: string | null
  experience_years: number | null
  experience_verification_source: string | null
  biography: string | null
  areas_of_expertise: string[]
  languages: string[]
  hospital_affiliation: string
  appointment_eligible: boolean
  video_consultation_eligible: boolean
  publication_status: PublicationStatus
  source_url: string | null
  last_verified_at: string | null
}

export interface DoctorWithSpecialties extends Doctor {
  specialties: DoctorSpecialtyRef[]
}

export interface SpecialtyWithCount extends Specialty {
  doctor_count: number
}

export interface ServicePackage {
  id: string
  slug: string
  name: string
  tier: number
  tagline: string | null
  description: string | null
  features: string[]
  is_active: boolean
  sort_order: number
}

export interface ServiceAddon {
  id: string
  slug: string
  name: string
  description: string | null
  category: string
  is_active: boolean
  sort_order: number
}

export interface HospitalPartner {
  id: string
  slug: string
  name: string
  short_name: string | null
  summary: string | null
  description: string | null
  address: string | null
  city: string | null
  state: string | null
  country: string | null
  website_url: string | null
  official_doctors_url: string | null
  departments: string[]
  facilities: string[]
  partnership_status: string
  partnership_verified: boolean
  is_active: boolean
  last_verified_at: string | null
}

export type AppointmentStatus =
  | 'new_enquiry'
  | 'under_review'
  | 'awaiting_hospital_confirmation'
  | 'confirmed'
  | 'rescheduled'
  | 'completed'
  | 'cancelled'

export const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  'new_enquiry',
  'under_review',
  'awaiting_hospital_confirmation',
  'confirmed',
  'rescheduled',
  'completed',
  'cancelled',
]

export const APPOINTMENT_STATUS_LABEL: Record<AppointmentStatus, string> = {
  new_enquiry: 'New enquiry',
  under_review: 'Under review',
  awaiting_hospital_confirmation: 'Awaiting hospital confirmation',
  confirmed: 'Confirmed',
  rescheduled: 'Rescheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export type VideoStatus =
  | 'new_request'
  | 'under_review'
  | 'awaiting_hospital_confirmation'
  | 'scheduled'
  | 'completed'
  | 'cancelled'

export const VIDEO_STATUSES: VideoStatus[] = [
  'new_request',
  'under_review',
  'awaiting_hospital_confirmation',
  'scheduled',
  'completed',
  'cancelled',
]

export const VIDEO_STATUS_LABEL: Record<VideoStatus, string> = {
  new_request: 'New request',
  under_review: 'Under review',
  awaiting_hospital_confirmation: 'Awaiting hospital confirmation',
  scheduled: 'Scheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export type EnquiryStatus = 'new' | 'in_review' | 'responded' | 'closed'
export const ENQUIRY_STATUSES: EnquiryStatus[] = ['new', 'in_review', 'responded', 'closed']
export const ENQUIRY_STATUS_LABEL: Record<EnquiryStatus, string> = {
  new: 'New',
  in_review: 'In review',
  responded: 'Responded',
  closed: 'Closed',
}

export type QuotationStatus = 'new' | 'in_review' | 'quoted' | 'closed'
export const QUOTATION_STATUSES: QuotationStatus[] = ['new', 'in_review', 'quoted', 'closed']
export const QUOTATION_STATUS_LABEL: Record<QuotationStatus, string> = {
  new: 'New',
  in_review: 'In review',
  quoted: 'Quoted',
  closed: 'Closed',
}

export interface SiteContent {
  hero: { eyebrow: string; headline: string; subheadline: string }
  contact: { email: string; whatsapp: string; phone: string; address: string; hours: string }
  disclaimers: { treatment_cost: string; verification: string; telemedicine: string }
  video_consultation: { headline: string; subheadline: string }
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  hero: {
    eyebrow: 'International Healthcare Coordination · Mangalore, India',
    headline: 'Your Health Journey, Thoughtfully Guided.',
    subheadline:
      'Access trusted healthcare in India through personalized medical coordination, specialist consultations and comprehensive international patient assistance.',
  },
  contact: {
    email: '',
    whatsapp: '',
    phone: '',
    address: 'Mangalore, Karnataka, India',
    hours: 'Coordinator replies are sent during India Standard Time working hours.',
  },
  disclaimers: {
    treatment_cost:
      'Treatment estimates are shared only when the hospital provides them. Final treatment costs are determined by the hospital after medical assessment.',
    verification:
      "Doctor listings are compiled from the hospital's official doctor directory. Experience, languages and consultation availability are shown only once verified; anything not yet verified is marked as awaiting verification inside the MEDYORA team dashboard.",
    telemedicine:
      'Video consultations are conducted by authorised medical professionals with hospital approval and under applicable telemedicine requirements. A video consultation request is never treated as a confirmed appointment until MEDYORA confirms the schedule with you.',
  },
  video_consultation: {
    headline: 'Your Doctor, Wherever You Are.',
    subheadline: 'Expert Medical Guidance, Before and Beyond Your Journey.',
  },
}

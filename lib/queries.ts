import { createPublicClient } from '@/lib/supabase/public'
import {
  DEFAULT_SITE_CONTENT,
  type DoctorWithSpecialties,
  type HospitalPartner,
  type ServiceAddon,
  type ServicePackage,
  type SiteContent,
  type Specialty,
  type SpecialtyWithCount,
} from '@/lib/types'

const SPECIALTY_FIELDS =
  'id, slug, name, category, tagline, description, conditions, services, sort_order, is_active'

type DoctorRow = {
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
  areas_of_expertise: string[] | null
  languages: string[] | null
  hospital_affiliation: string
  appointment_eligible: boolean
  video_consultation_eligible: boolean
  publication_status: DoctorWithSpecialties['publication_status']
  source_url: string | null
  last_verified_at: string | null
  doctor_specialties?: {
    is_primary: boolean
    specialties: Pick<Specialty, 'id' | 'slug' | 'name' | 'category'> | null
  }[]
}

function mapDoctor(row: DoctorRow): DoctorWithSpecialties {
  const specialties = (row.doctor_specialties ?? [])
    .filter((link) => link.specialties)
    .map((link) => ({
      ...link.specialties!,
      is_primary: link.is_primary,
    }))
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary))

  return {
    id: row.id,
    doctor_code: row.doctor_code,
    slug: row.slug,
    full_name: row.full_name,
    photo_url: row.photo_url,
    department: row.department,
    subspecialty: row.subspecialty,
    designation: row.designation,
    qualifications: row.qualifications,
    experience_years: row.experience_years,
    experience_verification_source: row.experience_verification_source,
    biography: row.biography,
    areas_of_expertise: row.areas_of_expertise ?? [],
    languages: row.languages ?? [],
    hospital_affiliation: row.hospital_affiliation,
    appointment_eligible: row.appointment_eligible,
    video_consultation_eligible: row.video_consultation_eligible,
    publication_status: row.publication_status,
    source_url: row.source_url,
    last_verified_at: row.last_verified_at,
    specialties,
  }
}

export async function getSpecialties(): Promise<Specialty[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('specialties')
    .select(SPECIALTY_FIELDS)
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
  if (error) {
    console.error('[v0] getSpecialties failed:', error.message)
    return []
  }
  return (data ?? []) as Specialty[]
}

export async function getSpecialtiesWithCounts(): Promise<SpecialtyWithCount[]> {
  const supabase = createPublicClient()
  const [specialtyResult, linkResult] = await Promise.all([
    supabase.from('specialties').select(SPECIALTY_FIELDS).eq('is_active', true).order('sort_order'),
    supabase.from('doctor_specialties').select('specialty_id'),
  ])
  if (specialtyResult.error) console.error('[v0] specialties failed:', specialtyResult.error.message)

  const counts = new Map<string, number>()
  for (const link of linkResult.data ?? []) {
    counts.set(link.specialty_id, (counts.get(link.specialty_id) ?? 0) + 1)
  }
  return ((specialtyResult.data ?? []) as Specialty[]).map((s) => ({
    ...s,
    doctor_count: counts.get(s.id) ?? 0,
  }))
}

export async function getSpecialtyBySlug(slug: string): Promise<Specialty | null> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('specialties')
    .select(SPECIALTY_FIELDS)
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle()
  if (error) {
    console.error('[v0] getSpecialtyBySlug failed:', error.message)
    return null
  }
  return (data as Specialty) ?? null
}

export async function getPublishedDoctors(): Promise<DoctorWithSpecialties[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('doctors')
    .select(
      '*, doctor_specialties(is_primary, specialties(id, slug, name, category))',
    )
    .eq('publication_status', 'published')
    .order('full_name', { ascending: true })
  if (error) {
    console.error('[v0] getPublishedDoctors failed:', error.message)
    return []
  }
  return ((data ?? []) as DoctorRow[]).map(mapDoctor)
}

export async function getDoctorBySlug(slug: string): Promise<DoctorWithSpecialties | null> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('doctors')
    .select('*, doctor_specialties(is_primary, specialties(id, slug, name, category))')
    .eq('slug', slug)
    .eq('publication_status', 'published')
    .maybeSingle()
  if (error) {
    console.error('[v0] getDoctorBySlug failed:', error.message)
    return null
  }
  return data ? mapDoctor(data as DoctorRow) : null
}

export async function getPackages(): Promise<ServicePackage[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('service_packages')
    .select('id, slug, name, tier, tagline, description, features, is_active, sort_order')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
  if (error) console.error('[v0] getPackages failed:', error.message)
  return (data ?? []) as ServicePackage[]
}

export async function getAddons(): Promise<ServiceAddon[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('service_addons')
    .select('id, slug, name, description, category, is_active, sort_order')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
  if (error) console.error('[v0] getAddons failed:', error.message)
  return (data ?? []) as ServiceAddon[]
}

export async function getHospitalPartner(): Promise<HospitalPartner | null> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from('hospital_partners')
    .select(
      'id, slug, name, short_name, summary, description, address, city, state, country, website_url, official_doctors_url, departments, facilities, partnership_status, partnership_verified, is_active, last_verified_at',
    )
    .eq('is_active', true)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle()
  if (error) console.error('[v0] getHospitalPartner failed:', error.message)
  return (data as HospitalPartner) ?? null
}

export async function getSiteContent(): Promise<SiteContent> {
  const supabase = createPublicClient()
  const { data, error } = await supabase.from('site_content').select('key, value')
  if (error) {
    console.error('[v0] getSiteContent failed:', error.message)
    return DEFAULT_SITE_CONTENT
  }
  const merged: SiteContent = structuredClone(DEFAULT_SITE_CONTENT)
  for (const row of data ?? []) {
    if (row.key in merged && row.value && typeof row.value === 'object') {
      const key = row.key as keyof SiteContent
      merged[key] = { ...merged[key], ...(row.value as Record<string, string>) } as never
    }
  }
  return merged
}

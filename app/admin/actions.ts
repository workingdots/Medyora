'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getAdminMember } from '@/lib/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { slugify } from '@/lib/format'
import {
  APPOINTMENT_STATUSES,
  ENQUIRY_STATUSES,
  QUOTATION_STATUSES,
  VIDEO_STATUSES,
} from '@/lib/types'

async function assertAdmin() {
  const member = await getAdminMember()
  if (!member) throw new Error('Not authorised')
  return member
}

function text(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

function optionalText(formData: FormData, key: string) {
  const value = text(formData, key)
  return value === '' ? null : value
}

function integer(formData: FormData, key: string, fallback: number | null = null) {
  const raw = text(formData, key)
  if (raw === '') return fallback
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

function checkbox(formData: FormData, key: string) {
  return formData.get(key) === 'on'
}

function isoDate(value: string) {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function lines(formData: FormData, key: string): string[] {
  return text(formData, key)
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 60)
}

function commaList(formData: FormData, key: string): string[] {
  return text(formData, key)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 30)
}

function withNotice(path: string, key: 'saved' | 'error', value = '1') {
  const separator = path.includes('?') ? '&' : '?'
  return `${path}${separator}${key}=${encodeURIComponent(value)}`
}

function safeRedirectPath(formData: FormData, fallback: string) {
  const raw = text(formData, 'redirectTo')
  return raw.startsWith('/admin') ? raw : fallback
}

/* ------------------------------- Doctors ------------------------------- */

export async function createDoctorAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const fullName = text(formData, 'full_name')
  if (fullName.length < 3) redirect(withNotice('/admin/doctors/new', 'error', 'Full name is required'))

  const slug = slugify(text(formData, 'slug') || fullName)
  const { data, error } = await admin
    .from('doctors')
    .insert({
      full_name: fullName,
      slug: slug || `doctor-${Date.now()}`,
      doctor_code: optionalText(formData, 'doctor_code'),
      department: optionalText(formData, 'department'),
      designation: optionalText(formData, 'designation'),
      qualifications: optionalText(formData, 'qualifications'),
      photo_url: optionalText(formData, 'photo_url'),
      hospital_affiliation: text(formData, 'hospital_affiliation') || 'KMC Hospital, Mangalore',
      biography: optionalText(formData, 'biography'),
      source_url: optionalText(formData, 'source_url'),
      publication_status: 'draft',
    })
    .select('id')
    .single()

  if (error || !data) {
    redirect(withNotice('/admin/doctors/new', 'error', error?.code === '23505' ? 'That slug or doctor code already exists' : 'Could not create doctor'))
  }

  revalidatePath('/admin/doctors')
  redirect(withNotice(`/admin/doctors/${data.id}`, 'saved'))
}

export async function updateDoctorAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const id = text(formData, 'id')
  if (!id) redirect(withNotice('/admin/doctors', 'error', 'Missing doctor id'))

  const allowedStatuses = ['draft', 'pending_verification', 'published', 'deactivated']
  const requestedStatus = text(formData, 'publication_status')
  const publicationStatus = allowedStatuses.includes(requestedStatus) ? requestedStatus : 'draft'

  const experience = integer(formData, 'experience_years')
  const lastVerifiedRaw = text(formData, 'last_verified_at')
  const fullName = text(formData, 'full_name')
  const slug = slugify(text(formData, 'slug') || fullName) || `doctor-${id.slice(0, 8)}`

  const { error } = await admin
    .from('doctors')
    .update({
      full_name: fullName,
      slug,
      doctor_code: optionalText(formData, 'doctor_code'),
      department: optionalText(formData, 'department'),
      designation: optionalText(formData, 'designation'),
      subspecialty: optionalText(formData, 'subspecialty'),
      qualifications: optionalText(formData, 'qualifications'),
      experience_years: experience !== null && experience >= 0 && experience <= 70 ? experience : null,
      experience_verification_source: optionalText(formData, 'experience_verification_source'),
      biography: optionalText(formData, 'biography'),
      areas_of_expertise: lines(formData, 'areas_of_expertise'),
      languages: commaList(formData, 'languages'),
      photo_url: optionalText(formData, 'photo_url'),
      hospital_affiliation: text(formData, 'hospital_affiliation') || 'KMC Hospital, Mangalore',
      appointment_eligible: checkbox(formData, 'appointment_eligible'),
      video_consultation_eligible: checkbox(formData, 'video_consultation_eligible'),
      publication_status: publicationStatus,
      source_url: optionalText(formData, 'source_url'),
      last_verified_at: isoDate(lastVerifiedRaw),
    })
    .eq('id', id)

  if (error) redirect(withNotice(`/admin/doctors/${id}`, 'error', error.code === '23505' ? 'That slug or doctor code is already in use' : 'Could not save doctor'))

  revalidatePath('/admin/doctors')
  revalidatePath(`/admin/doctors/${id}`)
  revalidatePath('/doctors')
  redirect(withNotice(safeRedirectPath(formData, `/admin/doctors/${id}`), 'saved'))
}

export async function setDoctorStatusAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const id = text(formData, 'id')
  const status = text(formData, 'publication_status')
  if (!id || !['draft', 'pending_verification', 'published', 'deactivated'].includes(status)) {
    redirect(withNotice('/admin/doctors', 'error', 'Invalid status change'))
  }
  const { error } = await admin.from('doctors').update({ publication_status: status }).eq('id', id)
  if (error) redirect(withNotice('/admin/doctors', 'error', 'Could not update publication status'))
  revalidatePath('/admin/doctors')
  revalidatePath(`/admin/doctors/${id}`)
  revalidatePath('/doctors')
  redirect(withNotice(safeRedirectPath(formData, '/admin/doctors'), 'saved'))
}

export async function assignSpecialtyAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const doctorId = text(formData, 'doctor_id')
  const specialtyId = text(formData, 'specialty_id')
  if (!doctorId || !specialtyId) redirect(withNotice(`/admin/doctors/${doctorId}`, 'error', 'Select a specialty'))
  const { error } = await admin
    .from('doctor_specialties')
    .upsert({ doctor_id: doctorId, specialty_id: specialtyId, is_primary: checkbox(formData, 'is_primary') }, { onConflict: 'doctor_id,specialty_id' })
  if (error) redirect(withNotice(`/admin/doctors/${doctorId}`, 'error', 'Could not assign specialty'))
  revalidatePath(`/admin/doctors/${doctorId}`)
  revalidatePath('/doctors')
  redirect(withNotice(`/admin/doctors/${doctorId}`, 'saved'))
}

export async function removeSpecialtyAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const doctorId = text(formData, 'doctor_id')
  const specialtyId = text(formData, 'specialty_id')
  const { error } = await admin
    .from('doctor_specialties')
    .delete()
    .eq('doctor_id', doctorId)
    .eq('specialty_id', specialtyId)
  if (error) redirect(withNotice(`/admin/doctors/${doctorId}`, 'error', 'Could not remove specialty'))
  revalidatePath(`/admin/doctors/${doctorId}`)
  revalidatePath('/doctors')
  redirect(withNotice(`/admin/doctors/${doctorId}`, 'saved'))
}

export async function updateCredentialsAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const id = text(formData, 'id')
  const redirectTo = safeRedirectPath(formData, '/admin/credentials')
  const experience = integer(formData, 'experience_years')
  if (experience !== null && (experience < 0 || experience > 70)) {
    redirect(withNotice(redirectTo, 'error', 'Experience must be between 0 and 70 years'))
  }
  const { error } = await admin
    .from('doctors')
    .update({
      qualifications: optionalText(formData, 'qualifications'),
      experience_years: experience,
      experience_verification_source: optionalText(formData, 'experience_verification_source'),
      areas_of_expertise: lines(formData, 'areas_of_expertise'),
      languages: commaList(formData, 'languages'),
    })
    .eq('id', id)
  if (error) redirect(withNotice(redirectTo, 'error', 'Could not save credentials'))
  revalidatePath('/admin/credentials')
  revalidatePath(`/admin/doctors/${id}`)
  revalidatePath('/doctors')
  redirect(withNotice(redirectTo, 'saved'))
}

/* ----------------------------- Availability ---------------------------- */

export async function addAvailabilityAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const doctorId = text(formData, 'doctor_id')
  const redirectTo = `/admin/availability?doctor=${doctorId}`
  const day = integer(formData, 'day_of_week')
  const start = text(formData, 'start_time')
  const end = text(formData, 'end_time')
  const mode = text(formData, 'consultation_mode')

  if (!doctorId || day === null || day < 0 || day > 6 || !start || !end) {
    redirect(withNotice(redirectTo, 'error', 'Provide a day and both times'))
  }
  if (end <= start) redirect(withNotice(redirectTo, 'error', 'End time must be after start time'))
  if (!['in_person', 'video', 'both'].includes(mode)) {
    redirect(withNotice(redirectTo, 'error', 'Invalid consultation mode'))
  }

  const { error } = await admin.from('doctor_availability').insert({
    doctor_id: doctorId,
    day_of_week: day,
    start_time: start,
    end_time: end,
    consultation_mode: mode,
    confirmed_by_hospital: checkbox(formData, 'confirmed_by_hospital'),
    notes: optionalText(formData, 'notes'),
  })
  if (error) redirect(withNotice(redirectTo, 'error', 'Could not add availability'))
  revalidatePath('/admin/availability')
  redirect(withNotice(redirectTo, 'saved'))
}

export async function toggleAvailabilityAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const id = text(formData, 'id')
  const doctorId = text(formData, 'doctor_id')
  const confirmed = checkbox(formData, 'confirmed_by_hospital')
  const { error } = await admin
    .from('doctor_availability')
    .update({ confirmed_by_hospital: confirmed })
    .eq('id', id)
  if (error) redirect(withNotice(`/admin/availability?doctor=${doctorId}`, 'error', 'Could not update availability'))
  revalidatePath('/admin/availability')
  redirect(withNotice(`/admin/availability?doctor=${doctorId}`, 'saved'))
}

export async function deleteAvailabilityAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const id = text(formData, 'id')
  const doctorId = text(formData, 'doctor_id')
  const { error } = await admin.from('doctor_availability').delete().eq('id', id)
  if (error) redirect(withNotice(`/admin/availability?doctor=${doctorId}`, 'error', 'Could not delete availability'))
  revalidatePath('/admin/availability')
  redirect(withNotice(`/admin/availability?doctor=${doctorId}`, 'saved'))
}

/* ----------------------------- Specialties ----------------------------- */

const SPECIALTY_CATEGORY_VALUES = ['medical_surgical', 'super_specialty', 'ancillary']

export async function createSpecialtyAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const name = text(formData, 'name')
  const category = text(formData, 'category')
  if (name.length < 3) redirect(withNotice('/admin/specialties/new', 'error', 'Name is required'))
  if (!SPECIALTY_CATEGORY_VALUES.includes(category)) {
    redirect(withNotice('/admin/specialties/new', 'error', 'Choose a category'))
  }
  const { data, error } = await admin
    .from('specialties')
    .insert({
      slug: slugify(text(formData, 'slug') || name),
      name,
      category,
      tagline: optionalText(formData, 'tagline'),
      description: text(formData, 'description') || 'Description pending.',
      conditions: lines(formData, 'conditions'),
      services: lines(formData, 'services'),
      sort_order: integer(formData, 'sort_order', 100) ?? 100,
      is_active: checkbox(formData, 'is_active'),
    })
    .select('id')
    .single()
  if (error || !data) {
    redirect(withNotice('/admin/specialties/new', 'error', error?.code === '23505' ? 'That slug already exists' : 'Could not create specialty'))
  }
  revalidatePath('/admin/specialties')
  revalidatePath('/specialties')
  redirect(withNotice(`/admin/specialties/${data.id}`, 'saved'))
}

export async function updateSpecialtyAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const id = text(formData, 'id')
  if (!id) redirect(withNotice('/admin/specialties', 'error', 'Missing specialty id'))
  const category = text(formData, 'category')
  if (!SPECIALTY_CATEGORY_VALUES.includes(category)) {
    redirect(withNotice(`/admin/specialties/${id}`, 'error', 'Invalid category'))
  }
  const name = text(formData, 'name')
  const slug = slugify(text(formData, 'slug') || name)
  if (!name || !slug) {
    redirect(withNotice(`/admin/specialties/${id}`, 'error', 'Name and slug are required'))
  }
  const { error } = await admin
    .from('specialties')
    .update({
      slug,
      name,
      category,
      tagline: optionalText(formData, 'tagline'),
      description: text(formData, 'description'),
      conditions: lines(formData, 'conditions'),
      services: lines(formData, 'services'),
      sort_order: integer(formData, 'sort_order', 0) ?? 0,
      is_active: checkbox(formData, 'is_active'),
    })
    .eq('id', id)
  if (error) redirect(withNotice(`/admin/specialties/${id}`, 'error', error.code === '23505' ? 'That slug already exists' : 'Could not save specialty'))
  revalidatePath('/admin/specialties')
  revalidatePath('/specialties')
  revalidatePath(`/specialties/${slug}`)
  redirect(withNotice(`/admin/specialties/${id}`, 'saved'))
}

/* ------------------------------- Requests ------------------------------ */

const REQUEST_TABLES: Record<string, { table: string; statuses: string[] }> = {
  appointment: { table: 'appointment_requests', statuses: APPOINTMENT_STATUSES },
  video: { table: 'video_consultation_requests', statuses: VIDEO_STATUSES },
  enquiry: { table: 'patient_enquiries', statuses: ENQUIRY_STATUSES },
  quotation: { table: 'quotation_requests', statuses: QUOTATION_STATUSES },
}

export async function updateRequestAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const kind = text(formData, 'kind')
  const id = text(formData, 'id')
  const status = text(formData, 'status')
  const redirectTo = safeRedirectPath(formData, '/admin')
  const config = REQUEST_TABLES[kind]

  if (!config || !id || !config.statuses.includes(status)) {
    redirect(withNotice(redirectTo, 'error', 'Invalid status update'))
  }

  const { error } = await admin
    .from(config.table)
    .update({ status, admin_notes: optionalText(formData, 'admin_notes') })
    .eq('id', id)
  if (error) redirect(withNotice(redirectTo, 'error', 'Could not update request'))
  revalidatePath(redirectTo.split('?')[0])
  revalidatePath('/admin')
  redirect(withNotice(redirectTo, 'saved'))
}

/* ------------------------------- Packages ------------------------------ */

export async function updatePackageAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const id = text(formData, 'id')
  const { error } = await admin
    .from('service_packages')
    .update({
      name: text(formData, 'name'),
      tagline: optionalText(formData, 'tagline'),
      description: optionalText(formData, 'description'),
      features: lines(formData, 'features'),
      tier: integer(formData, 'tier', 1) ?? 1,
      sort_order: integer(formData, 'sort_order', 0) ?? 0,
      is_active: checkbox(formData, 'is_active'),
    })
    .eq('id', id)
  if (error) redirect(withNotice('/admin/packages', 'error', 'Could not save package'))
  revalidatePath('/admin/packages')
  revalidatePath('/packages')
  redirect(withNotice('/admin/packages', 'saved'))
}

export async function updateAddonAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const id = text(formData, 'id')
  const { error } = await admin
    .from('service_addons')
    .update({
      name: text(formData, 'name'),
      description: optionalText(formData, 'description'),
      category: text(formData, 'category') || 'general',
      sort_order: integer(formData, 'sort_order', 0) ?? 0,
      is_active: checkbox(formData, 'is_active'),
    })
    .eq('id', id)
  if (error) redirect(withNotice('/admin/packages', 'error', 'Could not save service'))
  revalidatePath('/admin/packages')
  revalidatePath('/packages')
  redirect(withNotice('/admin/packages', 'saved'))
}

/* ------------------------------- Hospital ------------------------------ */

export async function updateHospitalAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const id = text(formData, 'id')
  const { error } = await admin
    .from('hospital_partners')
    .update({
      name: text(formData, 'name'),
      short_name: optionalText(formData, 'short_name'),
      summary: optionalText(formData, 'summary'),
      description: optionalText(formData, 'description'),
      address: optionalText(formData, 'address'),
      city: optionalText(formData, 'city'),
      state: optionalText(formData, 'state'),
      country: optionalText(formData, 'country'),
      website_url: optionalText(formData, 'website_url'),
      official_doctors_url: optionalText(formData, 'official_doctors_url'),
      departments: lines(formData, 'departments'),
      facilities: lines(formData, 'facilities'),
      partnership_status: text(formData, 'partnership_status') || 'initial_collaboration',
      partnership_verified: checkbox(formData, 'partnership_verified'),
      is_active: checkbox(formData, 'is_active'),
      last_verified_at: new Date().toISOString(),
    })
    .eq('id', id)
  if (error) redirect(withNotice('/admin/hospital', 'error', 'Could not save hospital information'))
  revalidatePath('/admin/hospital')
  revalidatePath('/about')
  redirect(withNotice('/admin/hospital', 'saved'))
}

/* ----------------------------- Site content ---------------------------- */

const CONTENT_SECTIONS = ['hero', 'contact', 'disclaimers', 'video_consultation'] as const

export async function updateSiteContentAction(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()
  const member = await getAdminMember()
  const section = text(formData, 'section')
  if (!CONTENT_SECTIONS.includes(section as (typeof CONTENT_SECTIONS)[number])) {
    redirect(withNotice('/admin/content', 'error', 'Unknown content section'))
  }

  const { data: existing, error: readError } = await admin
    .from('site_content')
    .select('value')
    .eq('key', section)
    .maybeSingle()
  if (readError) redirect(withNotice('/admin/content', 'error', 'Could not read content'))

  const merged: Record<string, string> = { ...((existing?.value as Record<string, string>) ?? {}) }
  for (const [key, value] of formData.entries()) {
    if (typeof value !== 'string') continue
    if (key.startsWith(`${section}.`)) {
      merged[key.slice(section.length + 1)] = value.trim()
    }
  }

  const { error } = await admin.from('site_content').upsert(
    { key: section, value: merged, updated_at: new Date().toISOString(), updated_by: member?.user_id ?? null },
    { onConflict: 'key' },
  )
  if (error) redirect(withNotice('/admin/content', 'error', 'Could not save content'))
  revalidatePath('/admin/content')
  revalidatePath('/')
  revalidatePath('/contact')
  revalidatePath('/video-consultation')
  revalidatePath('/packages')
  redirect(withNotice('/admin/content', 'saved'))
}

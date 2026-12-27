import type { SupabaseClient } from '@supabase/supabase-js'
import { buildReference } from '@/lib/format'

export class RequestError extends Error {
  status: number
  field?: string
  constructor(message: string, status = 422, field?: string) {
    super(message)
    this.status = status
    this.field = field
  }
}

type PatientInput = {
  full_name: string
  country: string
  email: string
  whatsapp: string
  age?: number
  gender?: string
}

async function findPatientId(supabase: SupabaseClient, email: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('patients')
    .select('id')
    .ilike('email', email)
    .limit(1)
    .maybeSingle()
  if (error) throw new RequestError('Could not verify patient record', 500)
  return data?.id ?? null
}

async function updatePatient(supabase: SupabaseClient, id: string, input: PatientInput): Promise<string> {
  const update: Record<string, unknown> = {
    full_name: input.full_name,
    country: input.country,
    whatsapp: input.whatsapp,
  }
  if (input.age !== undefined) update.age = input.age
  if (input.gender) update.gender = input.gender
  const { error } = await supabase.from('patients').update(update).eq('id', id)
  if (error) throw new RequestError('Could not update patient record', 500)
  return id
}

export async function upsertPatient(
  supabase: SupabaseClient,
  input: PatientInput,
): Promise<string> {
  const existingId = await findPatientId(supabase, input.email)
  if (existingId) return updatePatient(supabase, existingId, input)

  const { data, error: insertError } = await supabase
    .from('patients')
    .insert({
      full_name: input.full_name,
      country: input.country,
      email: input.email,
      whatsapp: input.whatsapp,
      age: input.age ?? null,
      gender: input.gender ?? null,
    })
    .select('id')
    .single()

  // A concurrent submission for the same new email may insert first; reuse that row.
  if (insertError?.code === '23505') {
    const racedId = await findPatientId(supabase, input.email)
    if (racedId) return updatePatient(supabase, racedId, input)
  }
  if (insertError || !data) throw new RequestError('Could not create patient record', 500)
  return data.id
}

/** Ensures referenced specialty/doctor exist and are publicly listed. */
export async function validateReferences(
  supabase: SupabaseClient,
  refs: { specialty_id?: string; doctor_id?: string },
) {
  if (refs.specialty_id) {
    const { data, error } = await supabase
      .from('specialties')
      .select('id')
      .eq('id', refs.specialty_id)
      .eq('is_active', true)
      .maybeSingle()
    if (error) throw new RequestError('Could not verify specialty', 500)
    if (!data) throw new RequestError('The selected specialty is not available', 422, 'specialty_id')
  }
  if (refs.doctor_id) {
    const { data, error } = await supabase
      .from('doctors')
      .select('id')
      .eq('id', refs.doctor_id)
      .eq('publication_status', 'published')
      .maybeSingle()
    if (error) throw new RequestError('Could not verify doctor', 500)
    if (!data) throw new RequestError('The selected doctor is not available', 422, 'doctor_id')
  }
}

export async function insertRequest(
  supabase: SupabaseClient,
  table:
    | 'appointment_requests'
    | 'video_consultation_requests'
    | 'patient_enquiries'
    | 'quotation_requests',
  prefix: 'APT' | 'VID' | 'ENQ' | 'QUO',
  buildRow: (reference: string) => Record<string, unknown>,
): Promise<string> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const reference = buildReference(prefix)
    const { error } = await supabase.from(table).insert({ ...buildRow(reference), reference })
    if (!error) return reference
    if (error.code !== '23505') {
      console.error(`[v0] insert into ${table} failed:`, error.message)
      throw new RequestError('Could not record your request', 500)
    }
  }
  throw new RequestError('Could not allocate a reference number', 500)
}

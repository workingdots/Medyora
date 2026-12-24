import { NextResponse } from 'next/server'
import { enquirySchema, fieldErrors } from '@/lib/validation'
import { insertRequest, RequestError, upsertPatient, validateReferences } from '@/lib/requests'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkRateLimit, clientKey } from '@/lib/rate-limit'

export async function POST(request: Request) {
  const limit = checkRateLimit(clientKey(request, 'enquiries'))
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: 'Too many requests. Please try again shortly.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds ?? 60) } },
    )
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: 'Invalid request body' }, { status: 400 })
  }

  const parsed = enquirySchema.safeParse(payload)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, errors: fieldErrors(parsed.error) }, { status: 422 })
  }

  const input = parsed.data
  const supabase = createAdminClient()

  try {
    await validateReferences(supabase, {
      specialty_id: input.specialty_id,
      doctor_id: input.doctor_id,
    })
    const patientId = await upsertPatient(supabase, {
      full_name: input.full_name,
      country: input.country,
      email: input.email,
      whatsapp: input.whatsapp,
      age: input.age,
    })
    const reference = await insertRequest(supabase, 'patient_enquiries', 'ENQ', (ref) => ({
      reference: ref,
      patient_id: patientId,
      specialty_id: input.specialty_id ?? null,
      doctor_id: input.doctor_id ?? null,
      treatment_enquiry: input.treatment_enquiry,
      travel_assistance: input.travel_assistance ?? [],
      preferred_contact_method: input.preferred_contact_method,
      status: 'new',
    }))
    return NextResponse.json({ ok: true, reference }, { status: 201 })
  } catch (error) {
    if (error instanceof RequestError) {
      return NextResponse.json(
        { ok: false, message: error.message, errors: error.field ? { [error.field]: error.message } : undefined },
        { status: error.status },
      )
    }
    console.error('[v0] patient enquiry failed:', error)
    return NextResponse.json({ ok: false, message: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}

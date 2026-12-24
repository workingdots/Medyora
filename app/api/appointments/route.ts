import { NextResponse } from 'next/server'
import { appointmentRequestSchema, fieldErrors } from '@/lib/validation'
import { insertRequest, RequestError, upsertPatient, validateReferences } from '@/lib/requests'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkRateLimit, clientKey } from '@/lib/rate-limit'

export async function POST(request: Request) {
  const limit = checkRateLimit(clientKey(request, 'appointments'))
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

  const parsed = appointmentRequestSchema.safeParse(payload)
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
      gender: input.gender,
    })
    const reference = await insertRequest(supabase, 'appointment_requests', 'APT', (ref) => ({
      reference: ref,
      patient_id: patientId,
      specialty_id: input.specialty_id,
      doctor_id: input.doctor_id ?? null,
      preferred_date: input.preferred_date ?? null,
      preferred_time: input.preferred_time ?? null,
      consultation_type: input.consultation_type,
      medical_enquiry: input.medical_enquiry ?? null,
      consent_privacy: true,
      status: 'new_enquiry',
    }))
    return NextResponse.json({ ok: true, reference }, { status: 201 })
  } catch (error) {
    if (error instanceof RequestError) {
      return NextResponse.json(
        { ok: false, message: error.message, errors: error.field ? { [error.field]: error.message } : undefined },
        { status: error.status },
      )
    }
    console.error('[v0] appointment request failed:', error)
    return NextResponse.json({ ok: false, message: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}

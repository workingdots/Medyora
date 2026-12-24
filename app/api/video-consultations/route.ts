import { NextResponse } from 'next/server'
import { fieldErrors, videoConsultationSchema } from '@/lib/validation'
import { insertRequest, RequestError, upsertPatient, validateReferences } from '@/lib/requests'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkRateLimit, clientKey } from '@/lib/rate-limit'

export async function POST(request: Request) {
  const limit = checkRateLimit(clientKey(request, 'video-consultations'))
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

  const parsed = videoConsultationSchema.safeParse(payload)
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
    const reference = await insertRequest(supabase, 'video_consultation_requests', 'VID', (ref) => ({
      reference: ref,
      patient_id: patientId,
      specialty_id: input.specialty_id ?? null,
      doctor_id: input.doctor_id ?? null,
      consultation_phase: input.consultation_phase,
      preferred_date: input.preferred_date ?? null,
      preferred_time: input.preferred_time ?? null,
      time_zone: input.time_zone ?? null,
      medical_notes: input.medical_notes ?? null,
      consent_privacy: true,
      status: 'new_request',
    }))
    return NextResponse.json({ ok: true, reference }, { status: 201 })
  } catch (error) {
    if (error instanceof RequestError) {
      return NextResponse.json(
        { ok: false, message: error.message, errors: error.field ? { [error.field]: error.message } : undefined },
        { status: error.status },
      )
    }
    console.error('[v0] video consultation request failed:', error)
    return NextResponse.json({ ok: false, message: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}

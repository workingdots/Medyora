import { NextResponse } from 'next/server'
import { fieldErrors, quotationSchema } from '@/lib/validation'
import { insertRequest, RequestError, upsertPatient } from '@/lib/requests'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkRateLimit, clientKey } from '@/lib/rate-limit'

export async function POST(request: Request) {
  const limit = checkRateLimit(clientKey(request, 'quotations'))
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

  const parsed = quotationSchema.safeParse(payload)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, errors: fieldErrors(parsed.error) }, { status: 422 })
  }

  const input = parsed.data
  const supabase = createAdminClient()

  try {
    if (input.package_id) {
      const { data, error } = await supabase
        .from('service_packages')
        .select('id')
        .eq('id', input.package_id)
        .eq('is_active', true)
        .maybeSingle()
      if (error) throw new RequestError('Could not verify package', 500)
      if (!data) throw new RequestError('The selected package is not available', 422, 'package_id')
    }

    const selectedServices = input.selected_services?.length ? input.selected_services : []

    if (!input.package_id && selectedServices.length === 0) {
      throw new RequestError(
        'Choose a package or at least one individual service for your quotation',
        422,
        'selected_services',
      )
    }

    const patientId = await upsertPatient(supabase, {
      full_name: input.full_name,
      country: input.country,
      email: input.email,
      whatsapp: input.whatsapp,
      age: input.age,
    })
    const reference = await insertRequest(supabase, 'quotation_requests', 'QUO', (ref) => ({
      reference: ref,
      patient_id: patientId,
      package_id: input.package_id ?? null,
      selected_services: selectedServices,
      notes: input.treatment_context ?? null,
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
    console.error('[v0] quotation request failed:', error)
    return NextResponse.json({ ok: false, message: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}

'use client'

import { useState } from 'react'

export type SubmitResult = {
  ok: boolean
  errors: Record<string, string>
  message: string | null
}

export function useSubmission() {
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState<string | null>(null)
  const [reference, setReference] = useState<string | null>(null)

  async function submit(endpoint: string, payload: Record<string, unknown>): Promise<SubmitResult> {
    setSubmitting(true)
    setErrors({})
    setMessage(null)
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean
        reference?: string
        errors?: Record<string, string>
        message?: string
      }
      if (!response.ok || !data.ok) {
        const nextErrors = data.errors ?? {}
        const nextMessage =
          data.message ?? 'Please review the highlighted fields and try again.'
        setErrors(nextErrors)
        setMessage(nextMessage)
        return { ok: false, errors: nextErrors, message: nextMessage }
      }
      setReference(data.reference ?? null)
      return { ok: true, errors: {}, message: null }
    } catch {
      const nextMessage =
        'We could not reach the server. Please check your connection and try again.'
      setMessage(nextMessage)
      return { ok: false, errors: {}, message: nextMessage }
    } finally {
      setSubmitting(false)
    }
  }

  function reset() {
    setReference(null)
    setErrors({})
    setMessage(null)
  }

  return { submitting, errors, message, reference, submit, reset }
}

'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2, Lock } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Field, FormNotice } from "@/components/forms/form-controls"
import { inputClass } from "@/components/forms/field-styles"

export function AdminLoginForm() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')

    const supabase = createClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })

    if (signInError) {
      setSubmitting(false)
      setError(
        signInError.message.toLowerCase().includes('rate')
          ? 'Too many attempts. Please wait a few minutes and try again.'
          : 'Invalid email or password.',
      )
      return
    }

    router.push('/admin')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field label="Work email" htmlFor="admin-email" required>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="username"
          className={inputClass}
        />
      </Field>
      <Field label="Password" htmlFor="admin-password" required>
        <input
          id="admin-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </Field>

      {error && <FormNotice tone="error">{error}</FormNotice>}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-12 w-full items-center justify-center gap-2 bg-primary px-8 text-[12px] font-semibold uppercase tracking-[0.18em] text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Signing in
          </>
        ) : (
          <>
            <Lock className="size-4" aria-hidden="true" />
            Sign in to dashboard
          </>
        )}
      </button>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Access is limited to authorised MEDYORA team members. Sessions are verified server-side on
        every dashboard request.
      </p>
    </form>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { AdminLoginForm } from '@/components/admin/login-form'
import { getAdminMember } from '@/lib/admin'

export const metadata: Metadata = {
  title: 'Team Login',
  robots: { index: false, follow: false },
}

export default async function AdminLoginPage() {
  const member = await getAdminMember()
  if (member) redirect('/admin')

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-24 size-[440px] rotate-45 border border-gold/20"
        />
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-serif text-2xl tracking-[0.24em]">MEDYORA</span>
          <span className="size-1.5 rounded-full bg-gold" />
        </Link>
        <div className="relative max-w-md">
          <span className="eyebrow">Team dashboard</span>
          <p className="mt-6 font-serif text-4xl leading-tight">
            Coordinating every journey, <em className="italic text-gold">privately</em>.
          </p>
          <p className="mt-5 text-sm leading-relaxed text-primary-foreground/65">
            Doctor profiles, appointment requests, video consultations, patient enquiries and website
            content — in one protected workspace.
          </p>
        </div>
        <p className="text-xs text-primary-foreground/45">World-Class Healthcare. Personalized Journeys.</p>
      </section>

      <section className="flex flex-col justify-center px-5 py-14 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-gold"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to medyora.in
          </Link>
          <h1 className="mt-8 text-4xl leading-tight">Team sign in</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Sign in with your MEDYORA team credentials to open the dashboard.
          </p>
          <div className="mt-8">
            <AdminLoginForm />
          </div>
        </div>
      </section>
    </main>
  )
}

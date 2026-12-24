import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-primary px-5 text-center text-primary-foreground">
      <span className="eyebrow">Page not found</span>
      <h1 className="mt-5 max-w-xl text-balance text-4xl leading-tight sm:text-5xl">
        This page is not part of your journey
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-primary-foreground/70">
        The link may have changed. Return home, or browse the doctor directory and specialties instead.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-12 items-center gap-2 bg-gold px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-primary transition-colors hover:bg-gold-soft"
        >
          Return home
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link
          href="/doctors"
          className="inline-flex h-12 items-center border border-primary-foreground/25 px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:border-gold hover:text-gold"
        >
          Find a doctor
        </Link>
      </div>
    </main>
  )
}

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { GoldRule } from '@/components/motion/gold-rule'
import { Reveal } from '@/components/site/reveal'

export function PageHero({
  eyebrow,
  title,
  intro,
  breadcrumb,
  children,
}: {
  eyebrow: string
  title: React.ReactNode
  intro?: React.ReactNode
  breadcrumb?: { href: string; label: string }[]
  children?: React.ReactNode
}) {
  return (
    <section className="relative overflow-hidden border-b border-gold/25 bg-primary pt-[72px] text-primary-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/2 hidden h-[420px] w-[420px] -translate-y-1/2 rotate-45 border border-gold/20 lg:block"
      />
      <div className="section-shell relative py-14 sm:py-16 lg:py-20">
        {breadcrumb && breadcrumb.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6">
            <Reveal direction="left" y={12}>
              <ol className="flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-primary-foreground/55">
                {breadcrumb.map((crumb) => (
                  <li key={crumb.href} className="flex items-center gap-1.5">
                    <Link href={crumb.href} className="transition-colors hover:text-gold">
                      {crumb.label}
                    </Link>
                    <ChevronRight className="size-3 text-primary-foreground/35" aria-hidden="true" />
                  </li>
                ))}
                <li className="text-gold" aria-current="page">
                  {eyebrow}
                </li>
              </ol>
            </Reveal>
          </nav>
        )}
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <GoldRule />
              <span className="eyebrow">{eyebrow}</span>
            </div>
            <Reveal y={26} delay={0.06} duration={0.8}>
              <h1 className="mt-5 max-w-3xl text-balance text-[2.1rem] leading-[1.1] sm:text-5xl lg:text-[3.25rem]">
                {title}
              </h1>
            </Reveal>
          </div>
          {intro && (
            <Reveal y={18} delay={0.18}>
              <p className="max-w-lg text-pretty text-[15px] leading-relaxed text-primary-foreground/70 lg:pb-1">
                {intro}
              </p>
            </Reveal>
          )}
        </div>
        {children && (
          <Reveal y={18} delay={0.26} className="mt-10">
            {children}
          </Reveal>
        )}
      </div>
    </section>
  )
}

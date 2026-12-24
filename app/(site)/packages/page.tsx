import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowDown, Building2, FileText, HeartHandshake } from 'lucide-react'
import { QuotationForm } from '@/components/forms/quotation-form'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { PackageSelectionProvider } from '@/components/packages/package-selection'
import { PackageShowcase } from '@/components/packages/package-showcase'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { Reveal } from '@/components/site/reveal'
import { getAddons, getPackages, getSiteContent } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Packages & Treatment Estimates',
  description:
    'Understand hospital treatment estimates and MEDYORA’s Essential, Comfort and Premium service packages, and request a personalised quotation.',
}

const ESTIMATE_COMPONENTS = [
  { label: 'Specialist consultation', note: 'Initial and follow-up reviews with the treating doctor' },
  { label: 'Investigations and imaging', note: 'Tests advised by the specialist before treatment' },
  { label: 'Procedure or surgery', note: 'Surgeon, anaesthesia and operating theatre charges' },
  { label: 'Hospital stay', note: 'Room category, nursing and intensive care if required' },
  { label: 'Medicines and consumables', note: 'As prescribed during the admission' },
  { label: 'Discharge and follow-up', note: 'Discharge summary and planned review' },
]

export default async function PackagesPage() {
  const [packages, addons, content] = await Promise.all([
    getPackages(),
    getAddons(),
    getSiteContent(),
  ])

  return (
    <main>
      <PageHero
        eyebrow="Packages & treatment estimates"
        title="Two clear parts: your treatment, and your journey"
        intro="Hospital treatment charges are determined by the hospital. MEDYORA service packages cover coordination and concierge support. We keep the two separate so you always know what you are paying for."
        breadcrumb={[{ href: '/', label: 'Home' }]}
      />

      <section className="bg-background py-16 lg:py-24">
        <div className="section-shell">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <Reveal direction="left">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center border border-gold/50 text-gold">
                  <Building2 className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <span className="eyebrow">Section A</span>
                  <h2 className="mt-1 text-3xl">Hospital treatment</h2>
                </div>
              </div>
              <p className="mt-5 text-pretty text-[15px] leading-relaxed text-muted-foreground">
                {content.disclaimers.treatment_cost}
              </p>
              <div className="mt-6 border-l-2 border-gold bg-secondary p-5 text-sm leading-relaxed text-muted-foreground">
                No treatment estimate is published on this page yet. Estimates are shared with you
                individually once the hospital has provided and verified them for your case.
              </div>
              <Link
                href="/contact"
                className="group mt-7 inline-flex h-12 items-center gap-2 bg-primary px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-all duration-300 hover:bg-primary/90 active:scale-[0.98]"
              >
                <FileText className="size-4" aria-hidden="true" />
                Request a treatment estimate
              </Link>
            </Reveal>

            <div>
              <Reveal>
                <span className="eyebrow">What an estimate may cover</span>
              </Reveal>
              <Stagger
                as="ul"
                className="mt-5 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2"
                stagger={0.06}
              >
                {ESTIMATE_COMPONENTS.map((item) => (
                  <StaggerItem
                    key={item.label}
                    as="li"
                    className="bg-background p-5 transition-colors duration-300 hover:bg-secondary/70"
                  >
                    <h3 className="text-lg leading-snug">{item.label}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{item.note}</p>
                  </StaggerItem>
                ))}
              </Stagger>
              <Reveal delay={0.1} className="mt-4 text-xs leading-relaxed text-muted-foreground">
                <p>
                  The exact components and amounts in your estimate are decided by the hospital after
                  medical assessment.
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <PackageSelectionProvider>
        <section className="border-y border-border bg-secondary py-16 lg:py-24">
          <div className="section-shell">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <span className="eyebrow">Section B — MEDYORA service packages</span>
                <Reveal y={22}>
                  <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">
                    Three levels of coordination and concierge support
                  </h2>
                </Reveal>
                <Reveal y={16} delay={0.1}>
                  <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                    Each package is customisable. MEDYORA does not publish fixed package prices — your
                    coordinator prepares a personalised quotation after understanding your needs.
                  </p>
                </Reveal>
              </div>
              <Link
                href="#quotation"
                className="group inline-flex items-center gap-2 text-sm font-medium underline-offset-8 hover:text-gold hover:underline"
              >
                Jump to the quotation form
                <ArrowDown
                  className="size-4 text-gold transition-transform duration-300 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <PackageShowcase packages={packages} />

            <div className="mt-8 flex items-start gap-3 text-xs leading-relaxed text-muted-foreground">
              <HeartHandshake className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
              <p className="max-w-3xl">
                MEDYORA service packages cover coordination and concierge support only. Hospital
                treatment charges, doctor fees, medicines and investigations are billed separately by
                the hospital.
              </p>
            </div>
          </div>
        </section>

        <section id="quotation" className="scroll-mt-24 bg-background py-16 lg:py-24">
          <div className="section-shell">
            <div className="max-w-2xl">
              <span className="eyebrow">Request a customised quotation</span>
              <Reveal y={22}>
                <h2 className="mt-3 text-3xl sm:text-4xl">Build the support around your journey</h2>
              </Reveal>
              <Reveal y={16} delay={0.1}>
                <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                  Choose a package, add individual services, or request individual services on their own.
                  A coordinator will respond with a personalised MEDYORA service quotation.
                </p>
              </Reveal>
            </div>
            <Reveal y={24} delay={0.12} className="mt-10 border border-border bg-background p-6 sm:p-8 lg:p-10">
              <QuotationForm packages={packages} addons={addons} />
            </Reveal>
          </div>
        </section>
      </PackageSelectionProvider>

      <CtaBand whatsapp={content.contact.whatsapp} />
    </main>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

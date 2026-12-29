import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { Parallax } from '@/components/motion/parallax'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { CtaBand } from '@/components/site/cta-band'
import { MediaImage } from '@/components/site/media-image'
import { PageHero } from '@/components/site/page-hero'
import { Reveal } from '@/components/site/reveal'
import { getSiteContent } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Patient Assistance',
  description:
    'MEDYORA’s international patient concierge support: coordination before arrival, during your journey in Mangalore and after treatment.',
}

const PHASES = [
  {
    key: 'Before arrival',
    title: 'Before arrival',
    intro: 'The groundwork that turns a distant hospital into a clear plan.',
    items: [
      'Initial enquiry and listening to your concern',
      'Medical report coordination with the hospital',
      'Specialist identification for your condition',
      'Doctor consultation requests',
      'Video consultation coordination',
      'Treatment estimate coordination',
      'Travel documentation assistance',
      'Visa guidance',
    ],
  },
  {
    key: 'During the journey',
    title: 'During the journey',
    intro: 'Once you land in Mangalore, the practical details are already arranged.',
    items: [
      'Airport pickup coordination',
      'Hospital appointment coordination',
      'Accommodation arrangements',
      'Food and dietary arrangements',
      'Local transport',
      'Language assistance where available',
      'Family assistance',
      'Personal patient coordinator',
    ],
  },
  {
    key: 'After treatment',
    title: 'After treatment',
    intro: 'The journey continues until recovery is on track back home.',
    items: [
      'Discharge coordination',
      'Return travel assistance',
      'Post-treatment video consultation requests',
      'Follow-up appointment coordination',
      'Recovery support coordination',
    ],
  },
]

export default async function PatientAssistancePage() {
  const content = await getSiteContent()

  return (
    <main>
      <PageHero
        eyebrow="Patient assistance"
        title="A concierge for the whole journey"
        intro="MEDYORA’s patient assistance is a single, continuous service — from your first enquiry to the weeks after you return home."
        breadcrumb={[{ href: '/', label: 'Home' }]}
      />

      <section className="bg-background py-16 lg:py-24">
        <div className="section-shell grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal direction="left">
            <Parallax className="aspect-[4/3]">
              <MediaImage
                src="/images/assistance.webp"
                alt="A MEDYORA coordinator meeting an international patient and family at the airport"
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover"
              />
            </Parallax>
          </Reveal>
          <div>
            <span className="eyebrow">What assistance means at MEDYORA</span>
            <Reveal y={22}>
              <h2 className="mt-4 text-balance text-3xl leading-tight sm:text-4xl">
                The hospital treats you. We take care of the path to the treatment.
              </h2>
            </Reveal>
            <Reveal y={16} delay={0.1}>
              <p className="mt-5 text-pretty text-[15px] leading-relaxed text-muted-foreground">
                International treatment involves reports, dates, travel, family arrangements and follow-up
                conversations across time zones. Your coordinator holds the thread of all of it, so you
                can focus on your health.
              </p>
            </Reveal>
            <Reveal
              y={16}
              delay={0.16}
              className="mt-7 flex flex-col gap-3 border-l-2 border-gold bg-secondary p-5 text-sm leading-relaxed text-muted-foreground"
            >
              <p>
                <strong className="font-semibold text-foreground">Coordination vs delivery.</strong>{' '}
                MEDYORA coordinates services; medical treatment, estimates and admission are delivered by
                the treating hospital and its doctors. Travel and accommodation are arranged with local
                service providers.
              </p>
            </Reveal>
            <Reveal delay={0.22}>
              <Link
                href="/appointment"
                className="group mt-8 inline-flex h-12 items-center gap-2 bg-primary px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-all duration-300 hover:bg-primary/90 active:scale-[0.98]"
              >
                Request an appointment
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-secondary py-16 lg:py-24">
        <div className="section-shell space-y-10">
          {PHASES.map((phase, index) => (
            <Reveal key={phase.key} delay={index * 0.05}>
              <div className="grid gap-8 border border-border bg-background p-8 transition-[border-color,box-shadow] duration-300 hover:border-gold/50 hover:shadow-[0_22px_46px_-34px_rgba(6,52,62,0.45)] lg:grid-cols-[0.8fr_1.2fr] lg:gap-12 lg:p-12">
                <div>
                  <span className="font-serif text-sm tracking-[0.2em] text-gold">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">{phase.title}</h2>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                    {phase.intro}
                  </p>
                </div>
                <Stagger as="ul" className="grid gap-x-8 gap-y-4 sm:grid-cols-2" stagger={0.045}>
                  {phase.items.map((item) => (
                    <StaggerItem
                      key={item}
                      as="li"
                      className="flex items-start gap-3 text-sm leading-relaxed text-foreground"
                    >
                      <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                      {item}
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-background py-16 lg:py-20">
        <div className="section-shell">
          <Stagger className="grid gap-8 sm:grid-cols-3" stagger={0.08}>
            {[
              {
                href: '/travel-accommodation',
                title: 'Travel & accommodation',
                body: 'Arrival, stays, transport and everyday needs for you and your family.',
              },
              {
                href: '/video-consultation',
                title: 'Video consultations',
                body: 'Speak with your doctor before travelling and after returning home.',
              },
              {
                href: '/packages',
                title: 'Packages & estimates',
                body: 'Choose the level of coordination and concierge support that suits you.',
              },
            ].map((link) => (
              <StaggerItem key={link.href} className="h-full">
                <Link
                  href={link.href}
                  className="group flex h-full flex-col border border-border p-7 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_22px_46px_-32px_rgba(6,52,62,0.45)]"
                >
                  <h3 className="text-xl leading-snug">{link.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{link.body}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground">
                    Learn more
                    <ArrowRight
                      className="size-4 text-gold transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <CtaBand whatsapp={content.contact.whatsapp} />
    </main>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

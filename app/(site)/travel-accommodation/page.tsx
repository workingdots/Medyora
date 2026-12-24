import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BedDouble, Car, FileCheck2, Languages, Plane, UtensilsCrossed, Users } from 'lucide-react'
import { Parallax } from '@/components/motion/parallax'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { CtaBand } from '@/components/site/cta-band'
import { MediaImage } from '@/components/site/media-image'
import { PageHero } from '@/components/site/page-hero'
import { Reveal } from '@/components/site/reveal'
import { SectionHeading } from '@/components/site/section-heading'
import { StayGallery } from '@/components/travel/stay-gallery'
import { getSiteContent } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Travel & Accommodation',
  description:
    'MEDYORA coordinates arrival, accommodation, local transport, food and family support around your treatment journey in Mangalore, India.',
}

const SERVICES = [
  {
    icon: Plane,
    title: 'Arrival & airport pickup',
    body: 'We coordinate a vehicle to receive you and your family at Mangalore International Airport and bring you to your accommodation or the hospital.',
  },
  {
    icon: BedDouble,
    title: 'Accommodation near the hospital',
    body: 'We shortlist and arrange stays based on your budget, the length of treatment and how close you would like to be to the hospital.',
  },
  {
    icon: Car,
    title: 'Local transportation',
    body: 'Transport for outpatient visits, investigations and discharge can be coordinated so you are not arranging rides on the day.',
  },
  {
    icon: UtensilsCrossed,
    title: 'Food & dietary needs',
    body: 'Guidance on meals that match your dietary preferences and any advice from your treating team, including for family members.',
  },
  {
    icon: Languages,
    title: 'Language assistance',
    body: 'Where available, interpretation support can be coordinated for hospital visits so nothing is lost in translation.',
  },
  {
    icon: Users,
    title: 'Family & accompanying persons',
    body: 'We plan for the people travelling with you — accommodation, local movement and daily practicalities around the hospital schedule.',
  },
]

export default async function TravelAccommodationPage() {
  const content = await getSiteContent()

  return (
    <main>
      <PageHero
        eyebrow="Travel & accommodation"
        title="Arrive gently. Settle in comfortably."
        intro="Treatment travel should not feel like logistics. MEDYORA coordinates the journey around your appointment so the days before and after feel calm."
        breadcrumb={[{ href: '/', label: 'Home' }]}
      />

      <section className="bg-background py-16 lg:py-24">
        <div className="section-shell">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div>
              <SectionHeading
                eyebrow="Mangalore, Karnataka"
                title="A coastal city, a considered stay"
                intro="Mangalore is well connected to the Gulf by air and offers a quieter rhythm than larger Indian metros — which suits recovery."
              />
              <Stagger className="mt-8 grid gap-4 sm:grid-cols-2" stagger={0.06}>
                {[
                  'Airport pickup coordination',
                  'Accommodation arrangements',
                  'Local transport for hospital visits',
                  'Food and dietary arrangements',
                  'Language assistance where available',
                  'Support for accompanying family',
                ].map((item) => (
                  <StaggerItem
                    key={item}
                    className="border-t border-gold/50 pt-4 text-sm leading-relaxed text-foreground"
                  >
                    {item}
                  </StaggerItem>
                ))}
              </Stagger>
              <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
                These services are coordinated by MEDYORA with local providers. Most are included in the
                Comfort and Premium packages, and any of them can be requested individually.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/packages"
                  className="group inline-flex h-12 items-center gap-2 bg-primary px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-all duration-300 hover:bg-primary/90 active:scale-[0.98]"
                >
                  View packages
                  <ArrowRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex h-12 items-center border border-gold px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-foreground transition-colors duration-300 hover:bg-gold hover:text-primary active:scale-[0.98]"
                >
                  Ask about travel
                </Link>
              </div>
            </div>

            <Reveal direction="right" className="relative">
              <Parallax className="aspect-[4/5]" priority>
                <MediaImage
                  src="/images/travel.webp"
                  alt="A quiet terrace overlooking the Arabian Sea near Mangalore at golden hour"
                  priority
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-cover"
                />
              </Parallax>
              <div
                aria-hidden="true"
                className="absolute -bottom-5 -right-5 -z-10 hidden h-2/3 w-2/3 border border-gold/60 lg:block"
              />
            </Reveal>
          </div>

          <div className="mt-16 lg:mt-24">
            <SectionHeading
              eyebrow="Arrival, stay and everything between"
              title="The days around your appointment, considered"
              intro="A glimpse of how the practical parts of the journey are arranged — the pickup, the place you rest and the movement between visits."
            />
            <div className="mt-10">
              <StayGallery />
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-secondary py-16 lg:py-24">
        <div className="section-shell">
          <SectionHeading
            eyebrow="What we coordinate"
            title="The practical details, handled"
            intro="Choose individual services, or include them through the Comfort and Premium packages."
          />
          <Stagger
            className="mt-12 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 lg:grid-cols-3"
            stagger={0.06}
          >
            {SERVICES.map((service) => (
              <StaggerItem key={service.title} className="group bg-background p-7">
                <span className="inline-flex size-10 items-center justify-center border border-gold/40 text-gold transition-colors duration-300 group-hover:bg-primary">
                  <service.icon
                    className="size-5 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
                    aria-hidden="true"
                  />
                </span>
                <h2 className="mt-4 text-xl leading-snug">{service.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{service.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="bg-background py-16 lg:py-24">
        <div className="section-shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <span className="eyebrow">Practical guidance</span>
            <Reveal y={22}>
              <h2 className="mt-4 text-balance text-3xl leading-tight sm:text-4xl">
                Planning your medical visit to India
              </h2>
            </Reveal>
            <Reveal y={16} delay={0.1}>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                A little preparation makes arrival smoother. Your coordinator will help you with the
                specifics once your appointment is confirmed.
              </p>
            </Reveal>
          </div>
          <div>
            <Stagger className="flex flex-col gap-6" stagger={0.08}>
              {[
                {
                  icon: FileCheck2,
                  title: 'Travel documentation & visa guidance',
                  body: 'We guide you on the documents typically needed for a medical visit to India, including the hospital appointment confirmation that supports a medical visa application where applicable. Visa decisions are made by the relevant authorities.',
                },
                {
                  icon: Plane,
                  title: 'Flights and arrival details',
                  body: 'Share your flight details with your coordinator before travel so airport pickup and your accommodation check-in can be aligned with your arrival time.',
                },
                {
                  icon: BedDouble,
                  title: 'Accommodation bookings',
                  body: 'Stays are arranged with local hotels or serviced accommodation based on your preferences. Confirmation details and costs are shared with you before booking.',
                },
              ].map((item) => (
                <StaggerItem key={item.title} className="group flex gap-5 border-t border-border pt-6">
                  <item.icon
                    className="mt-0.5 size-5 shrink-0 text-gold transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-xl leading-snug">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal delay={0.1} className="mt-6 text-xs leading-relaxed text-muted-foreground">
              <p>
                MEDYORA coordinates travel and accommodation services through third-party providers. The
                hospital is responsible for medical services; those charges remain separate from MEDYORA
                service packages.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBand whatsapp={content.contact.whatsapp} />
    </main>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

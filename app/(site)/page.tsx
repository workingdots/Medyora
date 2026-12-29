import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarCheck,
  ClipboardList,
  HeartPulse,
  Plane,
  Search,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Video,
} from 'lucide-react'
import { HomeHero } from '@/components/home/hero'
import { JourneySection } from '@/components/home/journey'
import { VideoPromo } from '@/components/home/video-promo'
import { Parallax } from '@/components/motion/parallax'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { CtaBand } from '@/components/site/cta-band'
import { MediaImage } from '@/components/site/media-image'
import { Reveal } from '@/components/site/reveal'
import { SectionHeading } from '@/components/site/section-heading'
import { getPublishedDoctors, getSiteContent, getSpecialtiesWithCounts } from '@/lib/queries'
import { SPECIALTY_CATEGORIES } from '@/lib/types'

const PATHWAYS = [
  {
    href: '/specialties',
    icon: Stethoscope,
    label: 'Explore specialties',
    description: 'Browse departments, conditions treated and the specialists attached to each.',
  },
  {
    href: '/doctors',
    icon: Search,
    label: 'Find a doctor',
    description: 'Search the directory by name, specialty, designation or area of expertise.',
  },
  {
    href: '/appointment',
    icon: CalendarCheck,
    label: 'Book a consultation',
    description: 'Send an appointment request and receive an enquiry reference instantly.',
  },
]

const SERVICES = [
  {
    icon: UserRound,
    title: 'Dedicated patient coordination',
    body: 'One named coordinator accompanies your enquiry from the first message through to follow-up.',
  },
  {
    icon: Stethoscope,
    title: 'Specialist identification',
    body: 'We help match your condition to the right department and doctor across our provider network.',
  },
  {
    icon: ClipboardList,
    title: 'Treatment estimate coordination',
    body: 'We request written treatment estimates from the hospital once the specialist has reviewed your case.',
  },
  {
    icon: Video,
    title: 'Video consultation coordination',
    body: 'Pre-treatment and post-treatment consultations are scheduled and confirmed with the doctor.',
  },
  {
    icon: Plane,
    title: 'Travel & accommodation assistance',
    body: 'Airport pickup, stays, local transport and practical support for accompanying family.',
  },
  {
    icon: HeartPulse,
    title: 'Post-treatment follow-up',
    body: 'Follow-up appointments and recovery conversations continue after you return home.',
  },
]

const WHY_POINTS = [
  {
    title: 'A person, not a portal',
    body: 'Your coordinator knows your file, your reports and your timeline, and speaks to the hospital on your behalf.',
  },
  {
    title: 'Clarity before commitment',
    body: 'Specialist eligibility, treatment estimates and hospital confirmation are explained before any travel decision.',
  },
  {
    title: 'One brand, many hands',
    body: 'MEDYORA remains your single point of contact while the hospital, doctors and travel partners deliver their services.',
  },
  {
    title: 'Continuity after discharge',
    body: 'Discharge instructions, medication questions and follow-up reviews are organised once you are back home.',
  },
]

export default async function HomePage() {
  const [content, specialties, doctors] = await Promise.all([
    getSiteContent(),
    getSpecialtiesWithCounts(),
    getPublishedDoctors(),
  ])

  return (
    <main>
      <HomeHero hero={content.hero} />

      <section className="border-b border-border bg-background">
        <Stagger
          className="section-shell grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0"
          stagger={0.08}
        >
          {PATHWAYS.map((pathway) => (
            <StaggerItem
              key={pathway.href}
              className="md:px-7 md:first:pl-0 md:last:pr-0"
            >
              <Link href={pathway.href} className="group flex gap-4 py-7">
                <span className="flex size-11 shrink-0 items-center justify-center border border-gold/50 text-gold transition-all duration-300 group-hover:bg-gold group-hover:text-primary">
                  <pathway.icon
                    className="size-5 transition-transform duration-500 group-hover:scale-110"
                    aria-hidden="true"
                  />
                </span>
                <span>
                  <span className="flex items-center gap-2 text-base font-medium text-foreground">
                    {pathway.label}
                    <ArrowRight
                      className="size-4 text-gold transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground">
                    {pathway.description}
                  </span>
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="bg-background py-20 lg:py-28">
        <div className="section-shell grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
          <Reveal direction="left" className="relative">
            <Parallax className="aspect-[4/5]">
              <MediaImage
                src="/images/consultation.webp"
                alt="A specialist discussing treatment notes with an international patient couple"
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </Parallax>
            <div
              aria-hidden="true"
              className="absolute -bottom-5 -right-5 -z-10 hidden h-2/3 w-2/3 border border-gold/60 lg:block"
            />
          </Reveal>

          <div>
            <SectionHeading
              eyebrow="International patient services"
              title="Care coordinated around your life, not the other way round"
              intro="From the first enquiry to the final follow-up, MEDYORA manages the practical and clinical coordination so you can focus on your health."
            />
            <Stagger
              className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2"
              stagger={0.06}
            >
              {SERVICES.map((service) => (
                <StaggerItem key={service.title} className="flex gap-4">
                  <service.icon
                    className="mt-1 size-5 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-lg leading-snug">{service.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{service.body}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal delay={0.15}>
              <Link
                href="/patient-assistance"
                className="group mt-10 inline-flex items-center gap-2 text-sm font-medium underline-offset-8 hover:text-gold hover:underline"
              >
                Explore patient assistance
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-secondary py-20 lg:py-28">
        <div className="section-shell">
          <SectionHeading
            eyebrow="Medical specialties"
            title="A complete directory of departments and specialist care"
            intro={`Browse ${specialties.length} departments and services, each with the conditions it treats and the ${doctors.length} specialists listed from the official hospital directory.`}
          />

          <Stagger className="mt-14 grid gap-6 lg:grid-cols-3" stagger={0.08}>
            {SPECIALTY_CATEGORIES.map((category) => {
              const items = specialties.filter((s) => s.category === category.value)
              return (
                <StaggerItem key={category.value} className="h-full">
                  <div className="group flex h-full flex-col border border-border bg-background p-7 transition-[border-color,box-shadow] duration-300 hover:border-gold/60 hover:shadow-[0_22px_46px_-32px_rgba(6,52,62,0.45)]">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-2xl">{category.label}</h3>
                      <span className="font-serif text-sm text-gold">{items.length}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{category.blurb}</p>
                    <ul className="mt-6 space-y-2.5">
                      {items.slice(0, 8).map((specialty) => (
                        <li key={specialty.id}>
                          <Link
                            href={`/specialties/${specialty.slug}`}
                            className="group/item flex items-center justify-between gap-3 border-b border-border/70 pb-2.5 text-sm text-foreground transition-colors hover:text-gold"
                          >
                            <span>{specialty.name}</span>
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              {specialty.doctor_count}
                              <ArrowUpRight
                                className="size-3.5 opacity-0 transition-all duration-300 group-hover/item:translate-x-0.5 group-hover/item:opacity-100"
                                aria-hidden="true"
                              />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    {items.length > 8 && (
                      <p className="mt-4 text-xs text-muted-foreground">
                        + {items.length - 8} more in this category
                      </p>
                    )}
                    <Link
                      href={`/specialties#${category.value}`}
                      className="group/link mt-6 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-foreground"
                    >
                      View all {category.label.toLowerCase()}
                      <ArrowRight
                        className="size-4 text-gold transition-transform duration-300 group-hover/link:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </StaggerItem>
              )
            })}
          </Stagger>
        </div>
      </section>

      <VideoPromo content={content.video_consultation} />

      <JourneySection />

      <section className="bg-secondary py-20 lg:py-28">
        <div className="section-shell grid gap-14 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="Why MEDYORA"
              title="A concierge standard for international healthcare"
              intro="Patients travelling to another country deserve more than a list of hospitals. MEDYORA adds the coordination, honesty and personal attention that the journey requires."
            />
            <Stagger className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2" stagger={0.07}>
              {WHY_POINTS.map((point) => (
                <StaggerItem key={point.title} className="border-t border-gold/50 pt-5">
                  <h3 className="text-xl leading-snug">{point.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{point.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal delay={0.15}>
              <Link
                href="/why-medyora"
                className="group mt-10 inline-flex items-center gap-2 text-sm font-medium underline-offset-8 hover:text-gold hover:underline"
              >
                Read the MEDYORA difference
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </Reveal>
          </div>

          <Reveal direction="right" className="relative">
            <Parallax className="aspect-[4/5] lg:mt-16">
              <MediaImage
                src="/images/assistance.webp"
                alt="A MEDYORA patient coordinator welcoming an international couple arriving at the airport"
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </Parallax>
            <div className="absolute left-6 top-6 max-w-[13rem] bg-primary/90 px-5 py-4 backdrop-blur-sm lg:left-8 lg:top-24">
              <Building2 className="size-5 text-gold" aria-hidden="true" />
              <p className="mt-2 text-sm leading-relaxed text-primary-foreground/85">
                Initial hospital collaboration with KMC Hospital, Mangalore.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-background py-20 lg:py-28">
        <div className="section-shell grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="Travel & accommodation"
              title="Arrive gently, settle in comfortably"
              intro="Treatment travel is tiring. MEDYORA coordinates arrival, stays and local movement so the days around your appointment feel calm and considered."
            />
            <Stagger
              as="ul"
              className="mt-9 grid gap-4 sm:grid-cols-2"
              stagger={0.05}
            >
              {[
                'Airport pickup coordination',
                'Accommodation arrangements near the hospital',
                'Local transport for visits and discharge',
                'Food and dietary coordination',
                'Language assistance where available',
                'Support for accompanying family',
              ].map((item) => (
                <StaggerItem
                  key={item}
                  as="li"
                  className="flex items-start gap-3 text-sm leading-relaxed text-foreground"
                >
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                  {item}
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal delay={0.15}>
              <Link
                href="/travel-accommodation"
                className="group mt-10 inline-flex items-center gap-2 text-sm font-medium underline-offset-8 hover:text-gold hover:underline"
              >
                Plan your travel with MEDYORA
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </Reveal>
          </div>
          <Reveal direction="right" className="relative">
            <Parallax className="aspect-[5/4]">
              <MediaImage
                src="/images/travel.webp"
                alt="A calm coastal terrace with coconut palms overlooking the Arabian Sea near Mangalore"
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover"
              />
            </Parallax>
            <div
              aria-hidden="true"
              className="absolute -bottom-5 -left-5 -z-10 hidden h-2/3 w-2/3 border border-gold/60 lg:block"
            />
          </Reveal>
        </div>
      </section>

      <CtaBand whatsapp={content.contact.whatsapp} />
    </main>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

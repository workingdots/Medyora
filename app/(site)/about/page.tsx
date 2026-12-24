import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Building2, ExternalLink, MapPin, ShieldCheck } from 'lucide-react'
import { Parallax } from '@/components/motion/parallax'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { CtaBand } from '@/components/site/cta-band'
import { MediaImage } from '@/components/site/media-image'
import { PageHero } from '@/components/site/page-hero'
import { Reveal } from '@/components/site/reveal'
import { SectionHeading } from '@/components/site/section-heading'
import { formatDate } from '@/lib/format'
import { getHospitalPartner, getSiteContent } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'MEDYORA is an international healthcare facilitation and medical concierge company based in Mangalore, India, with KMC Hospital, Mangalore as its initial hospital collaborator.',
}

export default async function AboutPage() {
  const [content, hospital] = await Promise.all([getSiteContent(), getHospitalPartner()])
  const addressLine = hospital
    ? [hospital.address, hospital.city, hospital.state, hospital.country].filter(Boolean).join(', ')
    : ''

  return (
    <main>
      <PageHero
        eyebrow="About MEDYORA"
        title="World-Class Healthcare. Personalized Journeys."
        intro="MEDYORA is an international healthcare facilitation and medical concierge company based in Mangalore, Karnataka, India, guiding patients from the Gulf and other international markets to trusted care."
        breadcrumb={[{ href: '/', label: 'Home' }]}
      />

      <section className="bg-background py-16 lg:py-24">
        <div className="section-shell grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="Who we are"
              title="A facilitation company built around the patient"
              intro="MEDYORA sits between the patient and the hospital — not to replace the hospital, but to make the journey to it clear, considered and well coordinated."
            />
            <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-muted-foreground">
              <p>
                Our primary brand is MEDYORA. Hospitals, doctors and healthcare providers are
                presented as part of our healthcare network — the delivery arms of a journey that
                MEDYORA coordinates.
              </p>
              <p>
                We start with an initial hospital collaboration in Mangalore and serve patients
                travelling from the United Arab Emirates, Saudi Arabia, Qatar, Oman, Kuwait, Bahrain
                and other international markets.
              </p>
              <p>
                Everything we publish about doctors, specialties and the hospital is drawn from
                official sources. Where information is not yet verified, we say so rather than fill
                the gap.
              </p>
            </div>
            <Stagger className="mt-10 grid gap-6 sm:grid-cols-2" stagger={0.07}>
              {[
                {
                  title: 'Clarity',
                  body: 'Plain explanation of what is confirmed, what is estimated and what still needs verification.',
                },
                {
                  title: 'Continuity',
                  body: 'One coordinator from first enquiry to post-treatment follow-up.',
                },
                {
                  title: 'Respect',
                  body: 'Your health information is treated as private and handled with care.',
                },
                {
                  title: 'Accountability',
                  body: 'A request is never called confirmed until the hospital confirms it.',
                },
              ].map((value) => (
                <StaggerItem key={value.title} className="border-t border-gold/50 pt-4">
                  <h3 className="text-xl leading-snug">{value.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{value.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          <Reveal direction="right" className="relative lg:self-start">
            <Parallax className="aspect-[4/5]">
              <MediaImage
                src="/images/network.webp"
                alt="A contemporary hospital building at twilight with warm light reflecting on water"
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary/70 via-transparent to-transparent"
              />
            </Parallax>
            <div className="absolute bottom-6 left-6 right-6 border-l border-gold pl-4">
              <p className="font-serif text-lg italic leading-snug text-primary-foreground drop-shadow">
                Mangalore, Karnataka — our home and your gateway to care in India.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {hospital && (
        <section id="network" className="scroll-mt-24 border-y border-border bg-secondary py-16 lg:py-24">
          <div className="section-shell">
            <SectionHeading
              eyebrow="Healthcare network"
              title={`Our initial hospital collaborator: ${hospital.name}`}
              intro={hospital.summary ?? undefined}
            />

            <div className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
              <div className="border border-border bg-background p-8 lg:p-10">
                <div className="flex items-start gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center border border-gold/50 text-gold">
                    <Building2 className="size-6" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="eyebrow">Initial collaboration</span>
                    <h3 className="mt-1 text-3xl">{hospital.name}</h3>
                  </div>
                </div>
                <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground">
                  {hospital.description}
                </p>

                <dl className="mt-8 space-y-4 text-sm">
                  {addressLine && (
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                          Location
                        </dt>
                        <dd className="mt-1 text-foreground">{addressLine}</dd>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Partnership status
                      </dt>
                      <dd className="mt-1 text-foreground">
                        Initial hospital collaboration
                        {hospital.last_verified_at ? ` · Details verified ${formatDate(hospital.last_verified_at)}` : ''}
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="mt-8 flex flex-wrap gap-3">
                  {hospital.website_url && (
                    <a
                      href={hospital.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 bg-primary px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      Official hospital website
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {hospital.official_doctors_url && (
                    <a
                      href={hospital.official_doctors_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 border border-gold px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-gold hover:text-primary"
                    >
                      Official doctor directory
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="border border-border bg-background p-8">
                  <h3 className="text-2xl">Departments listed</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Departments published on MEDYORA from the hospital&apos;s official directory.
                  </p>
                  {hospital.departments.length > 0 ? (
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {hospital.departments.map((department) => (
                        <li
                          key={department}
                          className="border border-border bg-secondary px-3 py-1.5 text-xs text-foreground"
                        >
                          {department}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 text-sm text-muted-foreground">Department list is being verified.</p>
                  )}
                </div>

                <div className="border border-border bg-background p-8">
                  <h3 className="text-2xl">Facilities</h3>
                  {hospital.facilities.length > 0 ? (
                    <ul className="mt-4 space-y-2 text-sm text-foreground">
                      {hospital.facilities.map((facility) => (
                        <li key={facility}>{facility}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      Facility details and hospital photographs are awaiting written approval from the
                      hospital, so nothing unapproved is displayed here.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                href="/doctors"
                className="group inline-flex items-center gap-2 text-sm font-medium underline-offset-8 hover:text-gold hover:underline"
              >
                Browse the doctor directory
                <ArrowUpRight className="size-4 text-gold" aria-hidden="true" />
              </Link>
              <Link
                href="/specialties"
                className="group inline-flex items-center gap-2 text-sm font-medium underline-offset-8 hover:text-gold hover:underline"
              >
                Explore specialties
                <ArrowUpRight className="size-4 text-gold" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <CtaBand whatsapp={content.contact.whatsapp} />
    </main>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

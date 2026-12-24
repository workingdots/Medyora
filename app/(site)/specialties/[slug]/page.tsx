import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CalendarCheck, Check, ClipboardList, Stethoscope } from 'lucide-react'
import { DoctorCard } from '@/components/doctors/doctor-card'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { Reveal } from '@/components/site/reveal'
import {
  getPublishedDoctors,
  getSiteContent,
  getSpecialtyBySlug,
  getSpecialties,
} from '@/lib/queries'
import { SPECIALTY_CATEGORY_LABEL } from '@/lib/types'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const specialty = await getSpecialtyBySlug(slug)
  if (!specialty) return { title: 'Specialty not found' }
  return {
    title: `${specialty.name} — Medical Specialties`,
    description: `${specialty.name} at MEDYORA: ${specialty.description}`.slice(0, 160),
  }
}

export default async function SpecialtyDetailPage({ params }: PageProps) {
  const { slug } = await params
  const [specialty, doctors, allSpecialties, content] = await Promise.all([
    getSpecialtyBySlug(slug),
    getPublishedDoctors(),
    getSpecialties(),
    getSiteContent(),
  ])
  if (!specialty) notFound()

  const specialtyDoctors = doctors.filter((doctor) =>
    doctor.specialties.some((s) => s.slug === specialty.slug),
  )
  const related = allSpecialties
    .filter((item) => item.category === specialty.category && item.slug !== specialty.slug)
    .slice(0, 6)

  return (
    <main>
      <PageHero
        eyebrow={SPECIALTY_CATEGORY_LABEL[specialty.category]}
        title={specialty.name}
        intro={specialty.tagline}
        breadcrumb={[
          { href: '/', label: 'Home' },
          { href: '/specialties', label: 'Specialties' },
        ]}
      >
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/appointment?specialty=${specialty.slug}`}
            className="inline-flex h-12 items-center gap-2 bg-gold px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-primary transition-colors hover:bg-gold-soft"
          >
            <CalendarCheck className="size-4" aria-hidden="true" />
            Request appointment
          </Link>
          <Link
            href={`/doctors?specialty=${specialty.slug}`}
            className="inline-flex h-12 items-center border border-primary-foreground/25 px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:border-gold hover:text-gold"
          >
            Browse doctors
          </Link>
        </div>
      </PageHero>

      <section className="bg-background py-14 lg:py-20">
        <div className="section-shell">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <span className="eyebrow">About the department</span>
              <Reveal y={20}>
                <p className="mt-5 text-pretty text-lg leading-relaxed text-foreground">
                  {specialty.description}
                </p>
              </Reveal>

              <div className="mt-10 grid gap-8 sm:grid-cols-2">
                <div>
                  <h2 className="flex items-center gap-2 text-xl">
                    <Stethoscope className="size-5 text-gold" aria-hidden="true" />
                    Conditions commonly seen
                  </h2>
                  <Stagger as="ul" className="mt-4 space-y-3" stagger={0.04} amount={0.08}>
                    {specialty.conditions.map((item) => (
                      <StaggerItem
                        as="li"
                        key={item}
                        className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground"
                      >
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                        {item}
                      </StaggerItem>
                    ))}
                  </Stagger>
                </div>
                <div>
                  <h2 className="flex items-center gap-2 text-xl">
                    <ClipboardList className="size-5 text-gold" aria-hidden="true" />
                    Services offered
                  </h2>
                  <Stagger as="ul" className="mt-4 space-y-3" stagger={0.04} amount={0.08}>
                    {specialty.services.map((item) => (
                      <StaggerItem
                        as="li"
                        key={item}
                        className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground"
                      >
                        <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                        {item}
                      </StaggerItem>
                    ))}
                  </Stagger>
                </div>
              </div>

              <div className="mt-10 border-l-2 border-gold bg-secondary p-5 text-sm leading-relaxed text-muted-foreground">
                <p>
                  Availability of specific procedures depends on the treating hospital and the
                  specialist&apos;s assessment. MEDYORA confirms what is available for your case
                  before you travel.
                </p>
              </div>
            </div>

            <Reveal direction="right" className="space-y-8">
              <div className="border border-border bg-secondary p-6">
                <span className="eyebrow">At a glance</span>
                <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex items-baseline justify-between gap-4 border-b border-border pb-3">
                    <dt className="text-muted-foreground">Category</dt>
                    <dd className="text-right font-medium text-foreground">
                      {SPECIALTY_CATEGORY_LABEL[specialty.category]}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-b border-border pb-3">
                    <dt className="text-muted-foreground">Doctors listed</dt>
                    <dd className="text-right font-medium text-foreground">{specialtyDoctors.length}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-muted-foreground">Hospital affiliation</dt>
                    <dd className="text-right font-medium text-foreground">KMC Hospital, Mangalore</dd>
                  </div>
                </dl>
                <Link
                  href={`/appointment?specialty=${specialty.slug}`}
                  className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Request an appointment
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>

              {related.length > 0 && (
                <div>
                  <span className="eyebrow">Related in {SPECIALTY_CATEGORY_LABEL[specialty.category]}</span>
                  <ul className="mt-4">
                    {related.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={`/specialties/${item.slug}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-3 text-sm text-foreground transition-colors hover:text-gold"
                        >
                          {item.name}
                          <ArrowRight
                            className="size-4 text-gold opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-secondary py-16 lg:py-20">
        <div className="section-shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Doctors in {specialty.name}</span>
              <h2 className="mt-3 text-3xl">
                {specialtyDoctors.length > 0
                  ? `${specialtyDoctors.length} specialist${specialtyDoctors.length === 1 ? '' : 's'} listed`
                  : 'Specialist matching through your coordinator'}
              </h2>
            </div>
            <Link
              href="/doctors"
              className="group inline-flex items-center gap-2 text-sm font-medium underline-offset-8 hover:text-gold hover:underline"
            >
              Search the full directory
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          {specialtyDoctors.length > 0 ? (
            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {specialtyDoctors.map((doctor, index) => (
                <Reveal key={doctor.id} delay={Math.min(index, 5) * 0.05}>
                  <DoctorCard doctor={doctor} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-8 max-w-2xl border border-dashed border-border bg-background p-8">
              <p className="text-pretty text-[15px] leading-relaxed text-muted-foreground">
                No individual doctor is currently listed under {specialty.name} in the hospital&apos;s
                official directory. Send your enquiry and a MEDYORA coordinator will identify the
                appropriate specialist and confirm availability with the hospital.
              </p>
              <Link
                href="/contact"
                className="mt-5 inline-flex h-11 items-center gap-2 border border-gold px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-gold hover:text-primary"
              >
                Ask a coordinator
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          )}

          <p className="mt-8 max-w-3xl text-xs leading-relaxed text-muted-foreground">
            {content.disclaimers.verification}
          </p>
        </div>
      </section>

      <CtaBand whatsapp={content.contact.whatsapp} />
    </main>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

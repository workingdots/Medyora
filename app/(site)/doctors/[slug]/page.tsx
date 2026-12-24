import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  ExternalLink,
  Languages,
  MapPin,
  Stethoscope,
  Video,
} from 'lucide-react'
import { DoctorCard } from '@/components/doctors/doctor-card'
import { DoctorPhoto } from '@/components/site/doctor-photo'
import { Reveal } from '@/components/site/reveal'
import { formatDate } from '@/lib/format'
import { getDoctorBySlug, getPublishedDoctors } from '@/lib/queries'
import { SPECIALTY_CATEGORY_LABEL } from '@/lib/types'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const doctor = await getDoctorBySlug(slug)
  if (!doctor) return { title: 'Doctor not found' }
  const specialty = doctor.specialties[0]?.name
  return {
    title: `${doctor.full_name}${specialty ? ` — ${specialty}` : ''}`,
    description: `${doctor.full_name}, ${doctor.designation ?? 'specialist'} at ${doctor.hospital_affiliation}. Request an appointment or video consultation through MEDYORA.`,
  }
}

export default async function DoctorProfilePage({ params }: PageProps) {
  const { slug } = await params
  const doctor = await getDoctorBySlug(slug)
  if (!doctor) notFound()

  const allDoctors = await getPublishedDoctors()
  const primary = doctor.specialties[0]
  const related = allDoctors
    .filter(
      (item) =>
        item.id !== doctor.id &&
        item.specialties.some((s) => doctor.specialties.some((own) => own.id === s.id)),
    )
    .slice(0, 3)

  const biography =
    doctor.biography ??
    `${doctor.full_name} is listed in the official hospital directory as ${doctor.designation ?? 'a specialist'}${
      doctor.department ? ` in ${doctor.department}` : ''
    }${doctor.qualifications ? `, with qualifications ${doctor.qualifications}` : ''}, affiliated with ${
      doctor.hospital_affiliation
    }. A fuller professional biography is being prepared with the MEDYORA clinical team; only verified details are shown above.`

  const expertise = doctor.areas_of_expertise.length
    ? doctor.areas_of_expertise
    : doctor.subspecialty
      ? [doctor.subspecialty]
      : []

  return (
    <main>
      <section className="border-b border-gold/25 bg-primary pt-[72px] text-primary-foreground">
        <div className="section-shell py-12 lg:py-16">
          <nav aria-label="Breadcrumb" className="mb-6 text-[11px] uppercase tracking-[0.16em] text-primary-foreground/55">
            <Link href="/doctors" className="transition-colors hover:text-gold">
              Find a doctor
            </Link>
            <span className="mx-2 text-primary-foreground/35">/</span>
            <span className="text-gold">{doctor.full_name}</span>
          </nav>
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              {primary && (
                <div className="flex items-center gap-3">
                  <span className="rule-gold" aria-hidden="true" />
                  <Link href={`/specialties/${primary.slug}`} className="eyebrow transition-colors hover:text-gold-soft">
                    {primary.name}
                  </Link>
                </div>
              )}
              <h1 className="mt-4 text-balance text-[2.2rem] leading-[1.08] sm:text-5xl">{doctor.full_name}</h1>
              {doctor.designation && (
                <p className="mt-3 font-serif text-xl italic text-gold">{doctor.designation}</p>
              )}
              {doctor.qualifications && (
                <p className="mt-2 text-sm uppercase tracking-[0.1em] text-primary-foreground/65">
                  {doctor.qualifications}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/appointment?doctor=${doctor.slug}`}
                className="inline-flex h-12 items-center gap-2 bg-gold px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-primary transition-colors hover:bg-gold-soft"
              >
                <CalendarCheck className="size-4" aria-hidden="true" />
                Request appointment
              </Link>
              <Link
                href={`/video-consultation?doctor=${doctor.slug}`}
                className="inline-flex h-12 items-center gap-2 border border-primary-foreground/25 px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:border-gold hover:text-gold"
              >
                <Video className="size-4" aria-hidden="true" />
                Video consultation
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-background py-14 lg:py-20">
        <div className="section-shell grid gap-12 lg:grid-cols-[380px_1fr] lg:gap-16">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <Reveal direction="scale" duration={0.9}>
              <div className="overflow-hidden border border-border">
                <div className="relative aspect-[4/5] bg-secondary">
                  <DoctorPhoto
                    src={doctor.photo_url}
                    name={doctor.full_name}
                    sizes="(min-width: 1024px) 380px, 100vw"
                    className="size-full"
                  />
                </div>
              </div>
            </Reveal>
            <div className="mt-6 border border-border bg-secondary p-5">
              <div className="flex items-start gap-3">
                <BadgeCheck className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />
                <div className="text-xs leading-relaxed text-muted-foreground">
                  <p className="font-semibold uppercase tracking-[0.14em] text-foreground">
                    Listing verification
                  </p>
                  <p className="mt-2">
                    Compiled from the hospital&apos;s official doctor directory
                    {doctor.last_verified_at ? ` on ${formatDate(doctor.last_verified_at)}` : ''}.
                  </p>
                  {doctor.source_url && (
                    <a
                      href={doctor.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 font-medium text-foreground underline underline-offset-4 hover:text-gold"
                    >
                      View official profile
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {doctor.doctor_code && (
                    <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-ink-soft">
                      Directory code {doctor.doctor_code}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <div>
              <h2 className="text-[1.75rem]">Professional profile</h2>
              <p className="mt-4 max-w-2xl text-pretty text-[15px] leading-relaxed text-muted-foreground">
                {biography}
              </p>
            </div>

            <div className="mt-10 grid gap-10 sm:grid-cols-2">
              <div>
                <h3 className="eyebrow">Areas of expertise</h3>
                {expertise.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {expertise.map((item) => (
                      <li
                        key={item}
                        className="border border-border bg-secondary px-3 py-1.5 text-xs text-foreground"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    Areas of expertise are awaiting verification against the hospital&apos;s official
                    profile.
                  </p>
                )}
                {doctor.areas_of_expertise.length > 0 && doctor.subspecialty && (
                  <p className="mt-4 text-xs text-muted-foreground">
                    Focus: {doctor.subspecialty}
                  </p>
                )}
              </div>

              <div>
                <h3 className="eyebrow">Specialties</h3>
                <ul className="mt-4 space-y-3">
                  {doctor.specialties.map((specialty) => (
                    <li key={specialty.id}>
                      <Link
                        href={`/specialties/${specialty.slug}`}
                        className="group flex items-start justify-between gap-4 border-b border-border pb-3 transition-colors hover:border-gold"
                      >
                        <span>
                          <span className="block text-sm font-medium text-foreground group-hover:text-gold">
                            {specialty.name}
                          </span>
                          <span className="mt-0.5 block text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                            {SPECIALTY_CATEGORY_LABEL[specialty.category]}
                          </span>
                        </span>
                        <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-12">
              <h3 className="eyebrow">Verified details</h3>
              <dl className="mt-5 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2">
                <DetailCell
                  icon={<Stethoscope className="size-4" aria-hidden="true" />}
                  label="Department"
                  value={doctor.department ?? 'Awaiting verification'}
                />
                <DetailCell
                  icon={<BadgeCheck className="size-4" aria-hidden="true" />}
                  label="Professional experience"
                  value={
                    doctor.experience_years
                      ? `${doctor.experience_years} years`
                      : 'Awaiting verification'
                  }
                />
                <DetailCell
                  icon={<Languages className="size-4" aria-hidden="true" />}
                  label="Languages spoken"
                  value={doctor.languages.length ? doctor.languages.join(', ') : 'Awaiting verification'}
                />
                <DetailCell
                  icon={<MapPin className="size-4" aria-hidden="true" />}
                  label="Hospital affiliation"
                  value={doctor.hospital_affiliation}
                />
              </dl>
            </div>

            <div className="mt-10 border-l-2 border-gold bg-secondary p-6">
              <h3 className="text-xl">Before you request an appointment</h3>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                <li>
                  MEDYORA reviews each request with the hospital and confirms doctor availability and
                  appointment eligibility before scheduling.
                </li>
                <li>
                  Your request receives an enquiry reference immediately. It becomes confirmed only
                  after the hospital confirms the slot.
                </li>
                <li>
                  Video consultations are subject to the doctor&apos;s approval and applicable
                  telemedicine requirements.
                </li>
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={`/appointment?doctor=${doctor.slug}`}
                  className="inline-flex h-11 items-center gap-2 bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Request appointment
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex h-11 items-center gap-2 border border-border px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:border-gold hover:text-gold"
                >
                  Ask a coordinator
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-secondary py-16 lg:py-20">
          <div className="section-shell">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="eyebrow">Also in {primary?.name ?? 'this specialty'}</span>
                <h2 className="mt-3 text-3xl">Other specialists you may consider</h2>
              </div>
              {primary && (
                <Link
                  href={`/specialties/${primary.slug}`}
                  className="group inline-flex items-center gap-2 text-sm font-medium underline-offset-8 hover:text-gold hover:underline"
                >
                  View the specialty
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              )}
            </div>
            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 0.06}>
                  <DoctorCard doctor={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

function DetailCell({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="bg-background p-5">
      <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <span className="text-gold">{icon}</span>
        {label}
      </dt>
      <dd className="mt-2 text-[15px] leading-snug text-foreground">{value}</dd>
    </div>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

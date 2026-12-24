import type { Metadata } from 'next'
import Link from 'next/link'
import { DoctorDirectory } from '@/components/doctors/doctor-directory'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { getPublishedDoctors, getSiteContent, getSpecialties } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Find Your Doctor',
  description:
    'Search MEDYORA’s doctor directory by name, specialty, designation or area of expertise. Listings are compiled from the hospital’s official doctor directory.',
}

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<{ specialty?: string; q?: string }>
}) {
  const { specialty = '', q = '' } = await searchParams
  const [doctors, specialties, content] = await Promise.all([
    getPublishedDoctors(),
    getSpecialties(),
    getSiteContent(),
  ])

  return (
    <main>
      <PageHero
        eyebrow="Find your doctor"
        title="Specialists, presented with clarity"
        intro={`Search ${doctors.length} doctor listings across ${specialties.length} specialties. Every profile is linked to its official source, and nothing is shown to you that has not been verified.`}
        breadcrumb={[{ href: '/', label: 'Home' }]}
      />

      <section className="bg-background py-14 lg:py-20">
        <div className="section-shell">
          <DoctorDirectory
            doctors={doctors}
            specialties={specialties}
            initialSpecialty={specialty}
            initialQuery={q}
          />

          <div className="mt-14 grid gap-6 border border-border bg-secondary p-7 sm:grid-cols-2 lg:grid-cols-3 lg:p-9">
            <div>
              <h2 className="text-xl">How listings are published</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Names, designations, qualifications, photographs and departments are taken from the
                hospital&apos;s official doctor directory and linked back to the source.
              </p>
            </div>
            <div>
              <h2 className="text-xl">What awaits verification</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Years of experience, languages spoken and consultation availability are shown only
                after verification. Until then, the profile says so plainly.
              </p>
            </div>
            <div>
              <h2 className="text-xl">How appointments are confirmed</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Every request is reviewed by a MEDYORA coordinator and confirmed with the hospital.
                A request is never treated as a confirmed appointment.
              </p>
            </div>
          </div>

          <p className="mt-8 text-sm text-muted-foreground">
            Not sure which specialist to choose?{' '}
            <Link href="/contact" className="font-medium text-foreground underline underline-offset-4 hover:text-gold">
              Send us your reports
            </Link>{' '}
            and a coordinator will guide you.
          </p>
        </div>
      </section>

      <CtaBand whatsapp={content.contact.whatsapp} />
    </main>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

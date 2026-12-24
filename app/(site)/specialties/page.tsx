import type { Metadata } from 'next'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { CtaBand } from '@/components/site/cta-band'
import { PageHero } from '@/components/site/page-hero'
import { SpecialtyDirectory } from '@/components/specialties/specialty-directory'
import { getSiteContent, getSpecialtiesWithCounts } from '@/lib/queries'
import { SPECIALTY_CATEGORIES } from '@/lib/types'

export const metadata: Metadata = {
  title: 'Medical Specialties',
  description:
    'Explore MEDYORA’s complete directory of medical and surgical departments, super specialties and ancillary services, with conditions treated, services offered and doctors listed.',
}

export default async function SpecialtiesPage() {
  const [specialties, content] = await Promise.all([getSpecialtiesWithCounts(), getSiteContent()])
  const totalDoctors = specialties.reduce((sum, item) => sum + item.doctor_count, 0)

  return (
    <main>
      <PageHero
        eyebrow="Medical specialties"
        title="Every department, explained plainly"
        intro={`${specialties.length} departments and services across medical, surgical, super-specialty and ancillary care, with ${totalDoctors} doctor listings attached. Each specialty describes what it treats and the services it offers — a listing does not imply every procedure is available in every department.`}
        breadcrumb={[{ href: '/', label: 'Home' }]}
      />

      <section className="bg-background py-14 lg:py-20">
        <div className="section-shell">
          <Stagger className="mb-10 grid gap-6 border-b border-border pb-10 md:grid-cols-3" stagger={0.08}>
            {SPECIALTY_CATEGORIES.map((category) => (
              <StaggerItem key={category.value}>
                <h2 className="text-xl">{category.label}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{category.blurb}</p>
              </StaggerItem>
            ))}
          </Stagger>

          <SpecialtyDirectory specialties={specialties} />

          <p className="mt-10 max-w-3xl text-xs leading-relaxed text-muted-foreground">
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

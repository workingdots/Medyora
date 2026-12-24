import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Lock, MonitorSmartphone, Stethoscope } from 'lucide-react'
import { VideoConsultationForm } from '@/components/forms/video-consultation-form'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { PageHero } from '@/components/site/page-hero'
import { ConsultationExperience } from '@/components/video/consultation-experience'
import { toDoctorOptions, toSpecialtyOptions } from '@/lib/form-options'
import { getPublishedDoctors, getSiteContent, getSpecialties } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Video Consultation',
  description:
    'Request a one-to-one video consultation with a specialist before travelling for treatment or after returning home. Coordinated by MEDYORA with the hospital.',
}

export default async function VideoConsultationPage({
  searchParams,
}: {
  searchParams: Promise<{ doctor?: string; specialty?: string }>
}) {
  const { doctor = '', specialty = '' } = await searchParams
  const [specialties, doctors, content] = await Promise.all([
    getSpecialties(),
    getPublishedDoctors(),
    getSiteContent(),
  ])

  return (
    <main>
      <PageHero
        eyebrow="One-to-one video consultations"
        title={content.video_consultation.headline}
        intro="Expert medical guidance from the specialist you are considering — before you travel, and again once you are home."
        breadcrumb={[{ href: '/', label: 'Home' }]}
      >
        <p className="max-w-2xl font-serif text-2xl italic leading-snug text-gold sm:text-3xl">
          {content.video_consultation.subheadline}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="#request"
            className="group inline-flex h-12 items-center gap-2 bg-gold px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-primary transition-all duration-300 hover:bg-gold-soft active:scale-[0.98]"
          >
            Request a consultation
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
          <Link
            href="/doctors"
            className="inline-flex h-12 items-center border border-primary-foreground/25 px-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors duration-300 hover:border-gold hover:text-gold active:scale-[0.98]"
          >
            Choose a doctor
          </Link>
        </div>
      </PageHero>

      <section className="bg-background py-16 lg:py-24">
        <div className="section-shell">
          <ConsultationExperience />

          <Stagger className="mt-12 grid gap-6 lg:grid-cols-3" stagger={0.08}>
            {[
              {
                icon: MonitorSmartphone,
                title: 'Scheduled with the hospital',
                body: 'A coordinator confirms the doctor’s availability and agrees a time in your time zone before anything is finalised.',
              },
              {
                icon: Lock,
                title: 'No automatic meeting links',
                body: 'Joining details are shared only after the doctor and hospital confirm the appointment, through an approved channel.',
              },
              {
                icon: Stethoscope,
                title: 'Authorised professionals only',
                body: 'Consultations are conducted by authorised medical professionals, with hospital approval and under applicable telemedicine rules.',
              },
            ].map((item) => (
              <StaggerItem key={item.title}>
                <div className="group border-t border-gold/50 pt-5">
                  <span className="inline-flex size-10 items-center justify-center border border-gold/40 text-gold transition-colors duration-300 group-hover:bg-primary">
                    <item.icon
                      className="size-5 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
                      aria-hidden="true"
                    />
                  </span>
                  <h3 className="mt-3 text-xl">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section id="request" className="scroll-mt-24 border-t border-border bg-secondary py-16 lg:py-24">
        <div className="section-shell grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-16">
          <div className="min-w-0">
            <div className="mb-8">
              <span className="eyebrow">Request a consultation</span>
              <h2 className="mt-3 text-3xl sm:text-4xl">One form, reviewed by a person</h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Complete the details below. You will receive a reference number immediately and a
                coordinator will confirm the appointment with the hospital.
              </p>
            </div>
            <div className="border border-border bg-background p-6 sm:p-8 lg:p-10">
              <VideoConsultationForm
                specialties={toSpecialtyOptions(specialties)}
                doctors={toDoctorOptions(doctors)}
                defaultSpecialtySlug={specialty}
                defaultDoctorSlug={doctor}
              />
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="border border-border bg-background p-6">
              <span className="eyebrow">Good to know</span>
              <ul className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground">
                <li>
                  Consultation charges, if any, are advised by your coordinator before the appointment
                  is scheduled.
                </li>
                <li>
                  Have your recent reports ready. After you submit, we share an approved secure process
                  for sending them to the doctor.
                </li>
                <li>
                  A request is never treated as a confirmed consultation until MEDYORA confirms the
                  schedule with you.
                </li>
              </ul>
            </div>
            <div className="border border-border bg-primary p-6 text-primary-foreground">
              <span className="eyebrow">Already travelled home?</span>
              <p className="mt-3 text-sm leading-relaxed text-primary-foreground/75">
                Select &ldquo;After treatment&rdquo; in the form and choose your treating doctor to
                arrange a follow-up review.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

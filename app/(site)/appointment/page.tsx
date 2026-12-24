import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CalendarCheck, Clock, MessageCircle, ShieldCheck } from 'lucide-react'
import { AppointmentForm } from '@/components/forms/appointment-form'
import { PageHero } from '@/components/site/page-hero'
import { toDoctorOptions, toSpecialtyOptions } from '@/lib/form-options'
import { phoneToWhatsappHref } from '@/lib/format'
import { getPublishedDoctors, getSiteContent, getSpecialties } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Request an Appointment',
  description:
    'Request an appointment with a specialist in Mangalore. Select a specialty and doctor, share your details and receive an enquiry reference immediately.',
}

export default async function AppointmentPage({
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
  const whatsappHref = content.contact.whatsapp ? phoneToWhatsappHref(content.contact.whatsapp) : null

  return (
    <main>
      <PageHero
        eyebrow="Appointment request"
        title="Tell us who you need to see"
        intro="Share the care you are seeking and your preferred timing. A patient coordinator reviews every request and confirms the appointment with the hospital before it becomes final."
        breadcrumb={[{ href: '/', label: 'Home' }]}
      />

      <section className="bg-background py-14 lg:py-20">
        <div className="section-shell grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-16">
          <div className="min-w-0">
            <AppointmentForm
              specialties={toSpecialtyOptions(specialties)}
              doctors={toDoctorOptions(doctors)}
              defaultSpecialtySlug={specialty}
              defaultDoctorSlug={doctor}
            />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="border border-border bg-secondary p-6">
              <span className="eyebrow">What happens next</span>
              <ol className="mt-5 space-y-5">
                {[
                  {
                    title: 'We review your request',
                    body: 'A coordinator checks the details and identifies the right specialist if you have not chosen one.',
                  },
                  {
                    title: 'The hospital confirms',
                    body: 'We confirm doctor availability and the appointment slot directly with the hospital.',
                  },
                  {
                    title: 'You receive confirmation',
                    body: 'We contact you on WhatsApp or email with the confirmed date, time and any preparations needed.',
                  },
                ].map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="font-serif text-sm tracking-[0.16em] text-gold">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>
                      <span className="block text-sm font-medium text-foreground">{step.title}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{step.body}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="border border-border p-6">
              <CalendarCheck className="size-5 text-gold" aria-hidden="true" />
              <h2 className="mt-3 text-xl">Prefer to start with a video call?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Speak with the specialist from home before deciding to travel.
              </p>
              <Link
                href="/video-consultation"
                className="group mt-4 inline-flex items-center gap-2 text-sm font-medium underline-offset-8 hover:text-gold hover:underline"
              >
                Request a video consultation
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>

            <div className="border border-border p-6">
              <MessageCircle className="size-5 text-gold" aria-hidden="true" />
              <h2 className="mt-3 text-xl">Questions first?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Send your reports or ask a coordinator before choosing a doctor.
              </p>
              <div className="mt-4 flex flex-col gap-2 text-sm">
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-medium text-foreground hover:text-gold"
                  >
                    <Clock className="size-4 text-gold" aria-hidden="true" />
                    WhatsApp MEDYORA
                  </a>
                )}
                <Link href="/contact" className="inline-flex items-center gap-2 font-medium text-foreground hover:text-gold">
                  <ShieldCheck className="size-4 text-gold" aria-hidden="true" />
                  Send an enquiry
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

import type { Metadata } from 'next'
import Link from 'next/link'
import { Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react'
import { EnquiryForm } from '@/components/forms/enquiry-form'
import { PageHero } from '@/components/site/page-hero'
import { toDoctorOptions, toSpecialtyOptions } from '@/lib/form-options'
import { phoneToWhatsappHref } from '@/lib/format'
import { getPublishedDoctors, getSiteContent, getSpecialties } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Contact MEDYORA',
  description:
    'Send an international patient enquiry to MEDYORA. Share your treatment question, preferred contact method and travel assistance needs.',
}

export default async function ContactPage({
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
  const hasDirectChannels = Boolean(
    content.contact.whatsapp || content.contact.email || content.contact.phone,
  )

  return (
    <main>
      <PageHero
        eyebrow="Contact MEDYORA"
        title="Begin with a conversation"
        intro="Tell us what you are seeking treatment for and how you would like to be contacted. Every enquiry is read by a MEDYORA patient coordinator."
        breadcrumb={[{ href: '/', label: 'Home' }]}
      />

      <section className="bg-background py-14 lg:py-20">
        <div className="section-shell grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-16">
          <div className="min-w-0">
            <div className="border border-border bg-background p-6 sm:p-8 lg:p-10">
              <h2 className="text-2xl">International patient enquiry</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Fields marked with <span className="text-gold">*</span> are required.
              </p>
              <div className="mt-8">
                <EnquiryForm
                  specialties={toSpecialtyOptions(specialties)}
                  doctors={toDoctorOptions(doctors)}
                  defaultSpecialtySlug={specialty}
                  defaultDoctorSlug={doctor}
                />
              </div>
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="border border-border bg-primary p-6 text-primary-foreground">
              <span className="eyebrow">MEDYORA</span>
              <p className="mt-3 font-serif text-xl italic leading-snug text-gold">
                World-Class Healthcare. Personalized Journeys.
              </p>
              <ul className="mt-6 space-y-4 text-sm text-primary-foreground/80">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>{content.contact.address || 'Mangalore, Karnataka, India'}</span>
                </li>
                <li className="flex gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>
                    {content.contact.hours ||
                      'Coordinator replies are sent during India Standard Time working hours.'}
                  </span>
                </li>
              </ul>

              <div className="mt-6 space-y-3 border-t border-primary-foreground/10 pt-6 text-sm">
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-primary-foreground/85 transition-colors hover:text-gold"
                  >
                    <MessageCircle className="size-4 text-gold" aria-hidden="true" />
                    WhatsApp {content.contact.whatsapp}
                  </a>
                )}
                {content.contact.email && (
                  <a
                    href={`mailto:${content.contact.email}`}
                    className="flex items-center gap-3 text-primary-foreground/85 transition-colors hover:text-gold"
                  >
                    <Mail className="size-4 text-gold" aria-hidden="true" />
                    {content.contact.email}
                  </a>
                )}
                {content.contact.phone && (
                  <a
                    href={`tel:${content.contact.phone.replace(/\s+/g, '')}`}
                    className="flex items-center gap-3 text-primary-foreground/85 transition-colors hover:text-gold"
                  >
                    <Phone className="size-4 text-gold" aria-hidden="true" />
                    {content.contact.phone}
                  </a>
                )}
                {!hasDirectChannels && (
                  <p className="text-xs leading-relaxed text-primary-foreground/60">
                    Direct WhatsApp and email lines are being activated. Use the enquiry form and a
                    coordinator will reply from the official MEDYORA channel.
                  </p>
                )}
              </div>
            </div>

            <div className="border border-border bg-secondary p-6">
              <ShieldCheck className="size-5 text-gold" aria-hidden="true" />
              <h2 className="mt-3 text-xl">Your privacy</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Enquiries are stored privately and are never published. Please avoid sending identity
                documents or payment details through this form.
              </p>
              <Link
                href="/privacy"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline-offset-8 hover:text-gold hover:underline"
              >
                Read the privacy notice
              </Link>
            </div>

            <div className="border border-border p-6">
              <h2 className="text-xl">Looking for something specific?</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/appointment" className="text-foreground underline-offset-4 hover:text-gold hover:underline">
                    Request an appointment
                  </Link>
                </li>
                <li>
                  <Link href="/video-consultation" className="text-foreground underline-offset-4 hover:text-gold hover:underline">
                    Request a video consultation
                  </Link>
                </li>
                <li>
                  <Link href="/packages" className="text-foreground underline-offset-4 hover:text-gold hover:underline">
                    Request a quotation or treatment estimate
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

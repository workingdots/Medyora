import Link from 'next/link'
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { GoldRule } from '@/components/motion/gold-rule'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { Reveal } from '@/components/site/reveal'
import { FOOTER_EXPLORE, FOOTER_JOURNEY } from '@/lib/site'
import type { SiteContent } from '@/lib/types'
import { phoneToWhatsappHref } from '@/lib/format'

export function SiteFooter({ content }: { content: SiteContent }) {
  const whatsappHref = content.contact.whatsapp ? phoneToWhatsappHref(content.contact.whatsapp) : null
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden bg-primary text-primary-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0">
        <GoldRule className="h-px w-full bg-gradient-to-r from-transparent via-gold/60 to-transparent" duration={1.2} />
      </div>
      <Stagger className="section-shell grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4 lg:gap-10" stagger={0.08}>
        <StaggerItem className="lg:col-span-1">
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-2xl tracking-[0.24em]">MEDYORA</span>
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-primary-foreground/70">
            International healthcare facilitation and medical concierge services, coordinating
            trusted care in Mangalore, India for patients and families travelling from abroad.
          </p>
          <p className="mt-6 font-serif text-lg italic text-gold">World-Class Healthcare.</p>
          <p className="font-serif text-lg italic text-gold">Personalized Journeys.</p>
        </StaggerItem>

        <StaggerItem>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">Explore</h2>
          <ul className="mt-5 space-y-3 text-sm text-primary-foreground/75">
            {FOOTER_EXPLORE.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="link-underline inline-flex items-center pb-0.5 transition-colors hover:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </StaggerItem>

        <StaggerItem>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
            Your Journey
          </h2>
          <ul className="mt-5 space-y-3 text-sm text-primary-foreground/75">
            {FOOTER_JOURNEY.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="link-underline inline-flex items-center pb-0.5 transition-colors hover:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </StaggerItem>

        <StaggerItem>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
            Contact MEDYORA
          </h2>
          <ul className="mt-5 space-y-4 text-sm text-primary-foreground/75">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
              <span>{content.contact.address || 'Mangalore, Karnataka, India'}</span>
            </li>
            {content.contact.whatsapp && whatsappHref && (
              <li className="flex gap-3">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline pb-0.5 transition-colors hover:text-gold"
                >
                  WhatsApp {content.contact.whatsapp}
                </a>
              </li>
            )}
            {content.contact.phone && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                <a
                  href={`tel:${content.contact.phone.replace(/\s+/g, '')}`}
                  className="link-underline pb-0.5 transition-colors hover:text-gold"
                >
                  {content.contact.phone}
                </a>
              </li>
            )}
            {content.contact.email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                <a
                  href={`mailto:${content.contact.email}`}
                  className="link-underline pb-0.5 transition-colors hover:text-gold"
                >
                  {content.contact.email}
                </a>
              </li>
            )}
            <li>
              <Link
                href="/contact"
                className="inline-flex h-10 items-center border border-gold px-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold transition-all duration-300 hover:bg-gold hover:text-primary active:scale-[0.97]"
              >
                Send an enquiry
              </Link>
            </li>
          </ul>
        </StaggerItem>
      </Stagger>

      <Reveal>
        <div className="border-t border-primary-foreground/10">
          <div className="section-shell flex flex-col gap-3 py-6 text-xs text-primary-foreground/55 md:flex-row md:items-center md:justify-between">
            <p>
              © {year} MEDYORA. Healthcare facilitation and patient concierge services. Medical
              services are delivered by the treating hospital and its doctors.
            </p>
            <div className="flex items-center gap-5">
              <Link href="/packages" className="link-underline pb-0.5 transition-colors hover:text-gold">
                Packages &amp; Estimates
              </Link>
              <Link href="/admin/login" className="link-underline pb-0.5 transition-colors hover:text-gold">
                Team Login
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </footer>
  )
}

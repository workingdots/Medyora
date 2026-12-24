'use client'

import { ArrowRight, MessageCircle } from 'lucide-react'
import { GoldRule } from '@/components/motion/gold-rule'
import { MotionLink } from '@/components/motion/motion-link'
import { Reveal } from '@/components/site/reveal'
import { phoneToWhatsappHref } from '@/lib/format'
import { TRANSITION } from '@/lib/motion'

export function CtaBand({
  eyebrow = 'Begin the conversation',
  title = 'Share your concern. We will help you find the right next step.',
  intro = 'Tell us what you are seeking treatment for. A MEDYORA patient coordinator reviews every enquiry personally and outlines the options with the hospital.',
  whatsapp = '',
}: {
  eyebrow?: string
  title?: string
  intro?: string
  whatsapp?: string
}) {
  const whatsappHref = whatsapp ? phoneToWhatsappHref(whatsapp) : null
  const whatsappMessage = encodeURIComponent(
    'Hello MEDYORA, I would like to plan a treatment journey in India.',
  )

  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0">
        <GoldRule className="h-px w-full bg-gradient-to-r from-transparent via-gold/70 to-transparent" duration={1.2} />
      </div>
      <div className="section-shell py-20 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal y={14}>
            <div className="flex items-center justify-center gap-3">
              <span className="rule-gold" aria-hidden="true" />
              <span className="eyebrow">{eyebrow}</span>
              <span className="rule-gold" aria-hidden="true" />
            </div>
          </Reveal>
          <Reveal y={24} delay={0.08}>
            <h2 className="mt-6 text-balance text-3xl leading-[1.15] sm:text-4xl lg:text-[2.9rem]">
              {title}
            </h2>
          </Reveal>
          <Reveal y={18} delay={0.16}>
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-[15px] leading-relaxed text-primary-foreground/70">
              {intro}
            </p>
          </Reveal>
          <Reveal y={18} delay={0.24}>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <MotionLink
                href="/appointment"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={TRANSITION.fast}
                className="group inline-flex h-12 w-full items-center justify-center gap-2 bg-gold px-7 text-[12px] font-semibold uppercase tracking-[0.18em] text-primary transition-colors hover:bg-gold-soft sm:w-auto"
              >
                Request an appointment
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </MotionLink>
              {whatsappHref ? (
                <MotionLink
                  href={`${whatsappHref}?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={TRANSITION.fast}
                  className="group inline-flex h-12 w-full items-center justify-center gap-2 border border-primary-foreground/25 px-7 text-[12px] font-semibold uppercase tracking-[0.18em] text-primary-foreground transition-colors hover:border-gold hover:text-gold sm:w-auto"
                >
                  <MessageCircle className="size-4 transition-transform duration-300 group-hover:-rotate-12" aria-hidden="true" />
                  WhatsApp MEDYORA
                </MotionLink>
              ) : (
                <MotionLink
                  href="/contact"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={TRANSITION.fast}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 border border-primary-foreground/25 px-7 text-[12px] font-semibold uppercase tracking-[0.18em] text-primary-foreground transition-colors hover:border-gold hover:text-gold sm:w-auto"
                >
                  Send an enquiry
                </MotionLink>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

'use client'

import Link from 'next/link'
import { useRef } from 'react'
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  ArrowRight,
  Building2,
  ClipboardList,
  HeartPulse,
  MessageCircle,
  Plane,
  Stethoscope,
  Video,
  type LucideIcon,
} from 'lucide-react'
import { Reveal } from '@/components/site/reveal'
import { SectionHeading } from '@/components/site/section-heading'
import { EASE, TRANSITION } from '@/lib/motion'
import { cn } from '@/lib/utils'

const STEPS: { title: string; body: string; icon: LucideIcon }[] = [
  {
    title: 'Initial enquiry',
    body: 'Share your concern, reports and preferences. You receive a reference number immediately and a coordinator takes ownership of your file.',
    icon: MessageCircle,
  },
  {
    title: 'Specialist identification',
    body: 'We identify the right department and doctor for your condition within the hospital’s official directory.',
    icon: Stethoscope,
  },
  {
    title: 'Doctor consultation request',
    body: 'We place the consultation request with the hospital, confirm the specialist’s availability and agree a video or in-person slot with you.',
    icon: Video,
  },
  {
    title: 'Treatment coordination',
    body: 'Once the specialist has advised a plan, we coordinate estimates, dates and admission requirements with the hospital.',
    icon: ClipboardList,
  },
  {
    title: 'Travel & accommodation assistance',
    body: 'We help plan arrival, stays, local transport and support for accompanying family so the days around treatment feel calm.',
    icon: Plane,
  },
  {
    title: 'Hospital visit',
    body: 'On the day, your coordinator stays reachable for admission, appointments and the practical questions that come up.',
    icon: Building2,
  },
  {
    title: 'Post-treatment follow-up',
    body: 'After discharge, we help schedule follow-up consultations, including video reviews once you are back home.',
    icon: HeartPulse,
  },
]

export function JourneySection() {
  const trackRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 78%', 'end 62%'],
  })
  const progress = useSpring(useTransform(scrollYProgress, [0, 1], [0.04, 1]), {
    stiffness: 120,
    damping: 26,
    mass: 0.6,
  })

  return (
    <section className="relative overflow-hidden bg-background py-20 lg:py-28">
      <div className="section-shell">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="The patient journey"
            title="A guided path, from first enquiry to follow-up"
            intro="Every MEDYORA journey follows the same considered sequence, adapted to your diagnosis, timeline and family."
          />
          <Reveal delay={0.15}>
            <Link
              href="/patient-assistance"
              className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-8 hover:text-gold hover:underline"
            >
              See how we assist at each stage
              <ArrowRight
                className="size-4 text-gold transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
        </div>

        <div ref={trackRef} className="relative mt-14">
          {/* Desktop rail */}
          <div
            aria-hidden="true"
            className="absolute left-[18px] right-[calc((100%-7.5rem)/7-18px)] top-[18px] hidden h-px bg-border lg:block"
          >
            <motion.span
              className="absolute inset-0 origin-left bg-gold"
              style={{ scaleX: reduceMotion ? 1 : progress }}
            />
          </div>

          {/* Mobile rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-[17px] top-1 w-px bg-border lg:hidden"
          >
            <motion.span
              className="absolute inset-0 origin-top bg-gold"
              style={{ scaleY: reduceMotion ? 1 : progress }}
            />
          </div>

          <ol className="relative grid gap-9 lg:grid-cols-7 lg:gap-5">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative pl-12 lg:pl-0">
                <motion.span
                  aria-hidden="true"
                  className="absolute left-0 top-0 z-10 flex size-9 items-center justify-center overflow-hidden rounded-full border border-gold/50 bg-background lg:relative lg:left-auto lg:top-auto lg:mb-5"
                  initial={reduceMotion ? false : { scale: 0.82, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.8 }}
                  transition={{ duration: 0.55, delay: index * 0.05, ease: EASE.out }}
                >
                  <motion.span
                    className="absolute inset-0 rounded-full bg-primary"
                    initial={reduceMotion ? false : { scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, amount: 0.8 }}
                    transition={{ ...TRANSITION.spring, delay: 0.22 + index * 0.06 }}
                  />
                  <step.icon className="relative size-4 text-gold" />
                </motion.span>

                <Reveal y={18} delay={Math.min(index, 4) * 0.05}>
                  <span className="font-serif text-sm tracking-[0.2em] text-gold">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3
                    className={cn(
                      'mt-2.5 text-balance text-lg leading-snug lg:text-[1.12rem]',
                      index === 4 && 'xl:max-w-[11rem]',
                    )}
                  >
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground lg:text-[13px] lg:leading-relaxed">
                    {step.body}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        <Reveal
          delay={0.1}
          className="mt-12 flex items-start gap-3 border-l-2 border-gold bg-secondary px-5 py-4 text-sm leading-relaxed text-muted-foreground"
        >
          <p>
            An appointment request is never treated as a confirmed appointment. MEDYORA confirms
            every consultation and admission with the hospital first, and communicates the confirmed
            schedule to you.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

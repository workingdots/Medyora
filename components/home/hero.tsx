'use client'

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import { useRef } from 'react'
import { MotionLink } from '@/components/motion/motion-link'
import { useMediaQuery } from '@/components/motion/use-media-query'
import { MediaImage } from '@/components/site/media-image'
import { EASE, TRANSITION } from '@/lib/motion'
import type { SiteContent } from '@/lib/types'
import { cn } from '@/lib/utils'

function RevealWords({
  text,
  delay = 0,
  className,
  reduceMotion,
}: {
  text: string
  delay?: number
  className?: string
  reduceMotion?: boolean | null
}) {
  const words = text.split(/\s+/).filter(Boolean)

  return (
    <>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden pb-[0.16em] align-bottom"
          style={{ marginBottom: '-0.16em' }}
        >
          <motion.span
            className={cn('inline-block', className)}
            initial={reduceMotion ? false : { y: '118%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 0.9, delay: delay + index * 0.06, ease: EASE.out }}
          >
            {word}
          </motion.span>
          {index < words.length - 1 && (
            <span className="inline-block w-[0.24em]" aria-hidden="true" />
          )}
        </span>
      ))}
    </>
  )
}

export function HomeHero({ hero }: { hero: SiteContent['hero'] }) {
  const [lead, ...rest] = hero.headline.split(',')
  const accent = rest.join(',').trim()
  const reduceMotion = useReducedMotion()
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const imageY = useSpring(useTransform(scrollYProgress, [0, 1], [0, 52]), {
    stiffness: 140,
    damping: 30,
    mass: 0.5,
  })
  const parallaxEnabled = isDesktop && !reduceMotion

  const enter = (delay: number, y = 18) => ({
    initial: reduceMotion ? false : { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: EASE.out },
  })

  return (
    <section
      ref={sectionRef}
      className="hero-sky relative overflow-hidden pt-[72px] text-foreground"
    >
      <div aria-hidden="true" className="hero-sky-layer" />

      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute left-5 top-[72px] hidden h-[calc(100%-72px)] w-px origin-top bg-gradient-to-b from-gold/0 via-gold/70 to-gold/0 sm:left-8 sm:block lg:left-12 xl:left-[max(3rem,calc((100vw-80rem)/2+3rem))]"
        initial={reduceMotion ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 1.3, delay: 0.15, ease: EASE.out }}
      />

      <div className="grid lg:min-h-[calc(100svh-72px)] lg:grid-cols-[1.04fr_0.96fr]">
        <div className="relative z-10 flex flex-col justify-center px-5 pb-14 pt-16 sm:px-8 sm:pb-16 sm:pt-20 lg:px-12 lg:py-24 xl:pl-[max(3rem,calc((100vw-80rem)/2+3rem))]">
          <div className="flex items-center gap-3">
            <motion.span
              aria-hidden="true"
              className="rule-gold origin-left"
              initial={reduceMotion ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.25, ease: EASE.out }}
            />
            <motion.p
              className="eyebrow max-w-[22rem] leading-relaxed text-gold-deep"
              {...enter(0.32, 12)}
            >
              {hero.eyebrow}
            </motion.p>
          </div>

          <h1
            aria-label={hero.headline}
            className="mt-7 max-w-[13ch] text-balance text-[2.6rem] leading-[1.04] sm:text-6xl lg:text-[4.1rem] xl:text-[4.5rem]"
          >
            <span aria-hidden="true">
              <RevealWords text={lead} delay={0.42} reduceMotion={reduceMotion} />
              {accent && (
                <>
                  <motion.span
                    className="text-gold-deep"
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.7 }}
                  >
                    ,
                  </motion.span>
                  <br />
                  <em className="font-light italic text-gold-deep">
                    <RevealWords text={accent} delay={0.6} reduceMotion={reduceMotion} />
                  </em>
                </>
              )}
            </span>
          </h1>

          <motion.p
            className="mt-7 max-w-xl text-pretty text-[15px] leading-relaxed text-foreground/75 sm:text-base"
            {...enter(0.95)}
          >
            {hero.subheadline}
          </motion.p>

          <motion.div
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            {...enter(1.08)}
          >
            <MotionLink
              href="/specialties"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={TRANSITION.fast}
              className="group inline-flex h-12 items-center justify-center gap-2 bg-gold px-7 text-[12px] font-semibold uppercase tracking-[0.18em] text-primary shadow-[0_18px_36px_-22px_rgba(6,52,62,0.65)] transition-colors hover:bg-gold-soft"
            >
              Explore specialties
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </MotionLink>
            <MotionLink
              href="/doctors"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={TRANSITION.fast}
              className="group inline-flex h-12 items-center justify-center gap-2 border border-foreground/25 px-7 text-[12px] font-semibold uppercase tracking-[0.18em] text-foreground transition-colors hover:border-gold-deep hover:text-gold-deep"
            >
              Find a doctor
              <ArrowRight
                className="size-4 opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100"
                aria-hidden="true"
              />
            </MotionLink>
          </motion.div>

          <motion.div {...enter(1.2, 12)}>
            <MotionLink
              href="/appointment"
              whileTap={{ scale: 0.98 }}
              className="group mt-6 inline-flex w-fit items-center gap-2 text-sm text-foreground/80 underline-offset-8 transition-colors hover:text-gold-deep hover:underline"
            >
              Book a consultation
              <ArrowUpRight
                className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </MotionLink>
          </motion.div>

          <motion.div
            className="mt-12 flex items-start gap-3 border-t border-foreground/15 pt-6 text-xs leading-relaxed text-foreground/70 lg:mt-16"
            {...enter(1.32, 14)}
          >
            <MapPin className="mt-0.5 size-4 shrink-0 text-gold-deep" aria-hidden="true" />
            <p className="max-w-sm">
              Initial hospital collaboration with KMC Hospital, Mangalore. Serving patients and
              families travelling from the Gulf and beyond.
            </p>
          </motion.div>
        </div>

        <div className="relative min-h-[420px] overflow-hidden lg:min-h-full">
          <motion.div
            className="hero-image-reveal absolute inset-x-0 -inset-y-[6%]"
            style={parallaxEnabled ? { y: imageY } : undefined}
          >
            <motion.div
              className="absolute inset-0"
              initial={reduceMotion ? false : { scale: 1.14 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.9, ease: EASE.soft }}
            >
              <MediaImage
                src="/images/hero.webp"
                alt="A MEDYORA patient coordinator walking with an international patient through a sunlit hospital atrium"
                priority
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="hero-drift object-[center_28%]"
              />
            </motion.div>
          </motion.div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-sky-deep/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-sky/90 lg:via-sky/0 lg:to-transparent"
          />

          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-2/5 bg-gradient-to-r from-transparent via-white/50 to-transparent"
            initial={reduceMotion ? { opacity: 0 } : { x: '-150%', skewX: -12, opacity: 0 }}
            animate={reduceMotion ? { opacity: 0 } : { x: '300%', skewX: -12, opacity: [0, 0.9, 0] }}
            transition={reduceMotion ? undefined : { duration: 1.7, delay: 1, ease: EASE.inOut }}
          />

          <motion.div
            className="absolute bottom-8 left-5 right-5 z-[2] sm:left-8 lg:left-10 lg:right-auto lg:max-w-xs"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.25, ease: EASE.out }}
          >
            <div className="border-l-2 border-gold-deep bg-background/85 px-5 py-4 shadow-[0_24px_50px_-32px_rgba(6,52,62,0.55)] backdrop-blur-md">
              <p className="font-serif text-lg italic leading-snug text-foreground">
                One coordinator. Every step of the journey.
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                Mangalore · Karnataka · India
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

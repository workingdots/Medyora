'use client'

import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { EASE } from '@/lib/motion'

/** Time the finished logo holds before the curtain lifts. */
const HOLD_MS = 2250

const maskFor = (src: string): CSSProperties => ({
  maskImage: `url(${src})`,
  WebkitMaskImage: `url(${src})`,
})

/**
 * Homepage brand intro: the MEDYORA emblem and wordmark assemble over the
 * same sky wash as the hero, take a single pass of light, then lift away to
 * reveal the page. Plays once on a fresh load of the homepage only.
 */
export function BrandIntro() {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  const [open, setOpen] = useState(pathname === '/')
  const dismiss = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return
    if (reduceMotion) {
      setOpen(false)
      return
    }

    const timer = window.setTimeout(dismiss, HOLD_MS)
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss()
    }

    root.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
      root.style.overflow = previousOverflow
    }
  }, [open, reduceMotion, dismiss])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="brand-intro"
          className="intro-splash hero-sky fixed inset-0 z-[200] overflow-hidden"
          initial={false}
          exit={{ y: '-100%', transition: { duration: 0.95, ease: EASE.inOut } }}
          onClick={dismiss}
        >
          <div aria-hidden="true" className="hero-sky-layer" />

          <motion.div
            className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
            exit={{ y: -24, opacity: 0, transition: { duration: 0.45, ease: EASE.inOut } }}
          >
            <motion.div
              className="relative"
              initial={{ opacity: 0, y: 26, scale: 0.94, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, ease: EASE.out, delay: 0.1 }}
            >
              <Image
                src="/images/medyora-mark.png"
                alt=""
                width={658}
                height={401}
                priority
                sizes="(min-width: 640px) 150px, 110px"
                className="block h-auto w-[clamp(100px,17vw,150px)]"
              />
              <span
                aria-hidden="true"
                className="intro-shine"
                style={maskFor('/images/medyora-mark.png')}
              />
            </motion.div>

            <motion.div
              className="relative mt-5 sm:mt-6"
              initial={{ opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' }}
              animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
              transition={{ duration: 0.9, ease: EASE.out, delay: 0.45 }}
            >
              <Image
                src="/images/medyora-wordmark.png"
                alt="MEDYORA"
                width={1400}
                height={243}
                priority
                sizes="(min-width: 640px) 440px, 74vw"
                className="block h-auto w-[min(74vw,440px)]"
              />
              <span
                aria-hidden="true"
                className="intro-shine"
                style={maskFor('/images/medyora-wordmark.png')}
              />
            </motion.div>

            <motion.span
              aria-hidden="true"
              className="mt-7 h-px bg-gradient-to-r from-transparent via-gold to-transparent sm:mt-8"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 'min(60vw, 260px)', opacity: 1 }}
              transition={{ duration: 0.85, ease: EASE.out, delay: 0.75 }}
            />

            <motion.p
              className="mt-5 max-w-xl pl-[0.3em] text-pretty text-[11px] font-semibold uppercase leading-relaxed tracking-[0.3em] text-gold-deep sm:text-xs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: EASE.out, delay: 0.95 }}
            >
              World-Class Healthcare. Personalized Journeys.
            </motion.p>
          </motion.div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent"
          />

          <motion.button
            type="button"
            onClick={dismiss}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="absolute bottom-5 right-5 z-20 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-deep/80 underline decoration-gold-deep/30 underline-offset-4 transition-colors hover:text-gold-deep hover:decoration-gold-deep focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold-deep sm:bottom-7 sm:right-8"
          >
            Skip intro
          </motion.button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

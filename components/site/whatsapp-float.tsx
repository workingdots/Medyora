'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { MessageCircle } from 'lucide-react'
import { MotionLink } from '@/components/motion/motion-link'
import { phoneToWhatsappHref } from '@/lib/format'
import { TRANSITION } from '@/lib/motion'

const POSITION_CLASS =
  'group fixed bottom-6 right-5 z-40 inline-flex size-13 items-center justify-center rounded-full bg-primary text-gold shadow-xl shadow-primary/30 ring-1 ring-gold/60 sm:right-8'

function FloatContent() {
  return (
    <>
      <MessageCircle className="size-6" aria-hidden="true" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-[calc(100%+12px)] hidden translate-x-2 whitespace-nowrap border border-gold/40 bg-primary px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:block"
      >
        WhatsApp MEDYORA
      </span>
    </>
  )
}

export function WhatsappFloat({ number }: { number: string }) {
  const href = number ? phoneToWhatsappHref(number) : null
  const message = encodeURIComponent(
    'Hello MEDYORA, I would like guidance on planning treatment in India.',
  )
  const reduceMotion = useReducedMotion()

  const motionProps = {
    initial: reduceMotion ? false : { opacity: 0, scale: 0.6, y: 12 },
    animate: { opacity: 1, scale: 1, y: 0 },
    whileHover: reduceMotion ? undefined : { scale: 1.08 },
    whileTap: { scale: 0.94 },
    transition: { ...TRANSITION.spring, delay: 1.1 },
  }

  const ring = !reduceMotion && (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-gold/60"
      initial={{ opacity: 0, scale: 1 }}
      animate={{ opacity: [0, 0.6, 0], scale: [1, 1.45, 1.6] }}
      transition={{ duration: 2, delay: 1.8, repeat: 1, repeatDelay: 0.8 }}
    />
  )

  if (href) {
    return (
      <motion.a
        href={`${href}?text=${message}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with MEDYORA on WhatsApp"
        className={POSITION_CLASS}
        {...motionProps}
      >
        {ring}
        <FloatContent />
      </motion.a>
    )
  }

  return (
    <MotionLink
      href="/contact"
      aria-label="Contact MEDYORA"
      className={POSITION_CLASS}
      {...motionProps}
    >
      {ring}
      <FloatContent />
    </MotionLink>
  )
}

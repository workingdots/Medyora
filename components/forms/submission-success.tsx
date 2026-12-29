'use client'

import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { EASE, TRANSITION } from '@/lib/motion'

/**
 * Rendered only after the server confirms the request was recorded, so the
 * confirmation animation can never appear for an unconfirmed submission.
 */
export function SubmissionSuccess({
  reference,
  title,
  children,
  onReset,
}: {
  reference: string
  title: string
  children?: React.ReactNode
  onReset?: () => void
}) {
  const reduceMotion = useReducedMotion()
  const cardRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  // The card replaces a long form, so bring it into view and move focus to the
  // confirmation heading for keyboard and screen-reader users.
  useEffect(() => {
    cardRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    headingRef.current?.focus({ preventScroll: true })
  }, [reduceMotion])

  return (
    <motion.div
      ref={cardRef}
      role="status"
      aria-live="polite"
      initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: EASE.out }}
      className="scroll-mt-28 border border-gold/60 bg-secondary p-8 sm:p-10"
    >
      <motion.span
        className="flex size-14 items-center justify-center rounded-full border border-gold/60 bg-background"
        initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ ...TRANSITION.spring, delay: 0.1 }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-7 text-gold"
        >
          <motion.path
            d="M5 12.5l4.2 4.2L19 7"
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: 0.3, ease: EASE.out }}
          />
        </svg>
      </motion.span>
      <motion.h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-5 text-3xl leading-tight outline-none"
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.2, ease: EASE.out }}
      >
        {title}
      </motion.h2>
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.32, ease: EASE.out }}
      >
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Your reference number is</p>
        <p className="mt-1 font-serif text-3xl tracking-[0.08em] text-foreground">{reference}</p>
        <div className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">{children}</div>
      </motion.div>
      {onReset && (
        <motion.button
          type="button"
          onClick={onReset}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45, ease: EASE.out }}
          whileTap={{ scale: 0.97 }}
          className="mt-7 inline-flex h-11 items-center border border-gold px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-gold hover:text-primary"
        >
          Submit another request
        </motion.button>
      )}
    </motion.div>
  )
}

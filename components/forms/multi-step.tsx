'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { EASE, TRANSITION } from '@/lib/motion'
import { cn } from '@/lib/utils'

export function StepProgress({
  steps,
  current,
}: {
  steps: { title: string }[]
  current: number
}) {
  return (
    <nav aria-label="Form progress">
      <ol className="grid gap-3" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, index) => {
          const done = index < current
          const active = index === current
          return (
            <li key={step.title} aria-current={active ? 'step' : undefined}>
              <div className="relative h-0.5 w-full overflow-hidden bg-border">
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 origin-left bg-gold"
                  initial={false}
                  animate={{ scaleX: index <= current ? 1 : 0 }}
                  transition={TRANSITION.slow}
                />
              </div>
              <div className="mt-3 flex items-start gap-2">
                <motion.span
                  aria-hidden="true"
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold transition-colors duration-300',
                    done || active
                      ? 'border-gold bg-primary text-gold'
                      : 'border-border text-muted-foreground',
                  )}
                  animate={active ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                  transition={{ duration: 0.45, ease: EASE.out }}
                >
                  {done ? <Check className="size-3" /> : index + 1}
                </motion.span>
                <span
                  className={cn(
                    'text-[10px] font-semibold uppercase leading-snug tracking-[0.12em] transition-colors duration-300 sm:text-[11px] sm:tracking-[0.16em]',
                    active ? 'text-foreground' : done ? 'text-ink-soft' : 'text-muted-foreground/80',
                  )}
                >
                  {step.title}
                </span>
              </div>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/**
 * Slides the active step in from the direction of travel. Only the active
 * step is mounted; parent forms keep every value in controlled state so
 * nothing is lost between steps.
 */
export function StepTransition({
  stepKey,
  direction,
  children,
}: {
  stepKey: number
  direction: number
  children: ReactNode
}) {
  const reduceMotion = useReducedMotion()

  const variants = {
    enter: (dir: number) =>
      reduceMotion ? { opacity: 0 } : { opacity: 0, x: dir >= 0 ? 32 : -32 },
    center: { opacity: 1, x: 0 },
    exit: (dir: number) =>
      reduceMotion ? { opacity: 0 } : { opacity: 0, x: dir >= 0 ? -32 : 32 },
  }

  return (
    <AnimatePresence mode="wait" custom={direction} initial={false}>
      <motion.div
        key={stepKey}
        custom={direction}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: reduceMotion ? 0.15 : 0.32, ease: EASE.out }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

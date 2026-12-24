'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { EASE } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Signature gold rule that draws in from the left when it enters view. */
export function GoldRule({
  className,
  delay = 0,
  once = true,
  duration = 0.8,
}: {
  className?: string
  delay?: number
  once?: boolean
  duration?: number
}) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.span
      aria-hidden="true"
      className={cn('block origin-left', className ?? 'rule-gold')}
      initial={reduceMotion ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once, amount: 0.4 }}
      transition={{ duration, delay, ease: EASE.out }}
    />
  )
}

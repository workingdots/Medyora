'use client'

import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
import { EASE, VIEWPORT } from '@/lib/motion'

type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'fade' | 'scale'

function initialOffset(direction: RevealDirection, distance: number) {
  switch (direction) {
    case 'down':
      return { y: -distance }
    case 'left':
      return { x: -distance }
    case 'right':
      return { x: distance }
    case 'fade':
      return {}
    case 'scale':
      return { scale: 0.96 }
    default:
      return { y: distance }
  }
}

export function Reveal({
  children,
  delay = 0,
  className,
  y = 20,
  x,
  direction,
  duration = 0.75,
  once = true,
}: {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
  x?: number
  direction?: RevealDirection
  duration?: number
  once?: boolean
}) {
  const reduceMotion = useReducedMotion()
  const resolvedDirection: RevealDirection =
    direction ?? (x !== undefined ? (x < 0 ? 'left' : 'right') : 'up')
  const offset = initialOffset(
    resolvedDirection,
    resolvedDirection === 'left' || resolvedDirection === 'right' ? Math.abs(x ?? y) : Math.abs(y),
  )

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ ...VIEWPORT, once }}
      transition={{ duration: reduceMotion ? 0 : duration, delay: reduceMotion ? 0 : delay, ease: EASE.out }}
    >
      {children}
    </motion.div>
  )
}

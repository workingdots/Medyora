'use client'

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { EASE } from '@/lib/motion'
import { useMediaQuery } from '@/components/motion/use-media-query'
import { cn } from '@/lib/utils'

/**
 * Image frame with a soft scroll parallax (desktop only) and a scale reveal.
 * The inner track is oversized so the parallax never exposes an edge.
 */
export function Parallax({
  children,
  className,
  distance = 26,
  reveal = true,
  priority = false,
  revealScale = 1.08,
}: {
  children: ReactNode
  className?: string
  distance?: number
  reveal?: boolean
  priority?: boolean
  revealScale?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useSpring(useTransform(scrollYProgress, [0, 1], [-distance, distance]), {
    stiffness: 140,
    damping: 30,
    mass: 0.5,
  })
  const parallaxEnabled = isDesktop && !reduceMotion && reveal

  const initial = !reveal || reduceMotion
    ? false
    : priority
      ? { scale: revealScale }
      : { scale: revealScale, opacity: 0 }

  return (
    <div ref={ref} className={cn('relative overflow-hidden bg-secondary', className)}>
      <motion.div
        className="absolute inset-x-0 -inset-y-[8%]"
        style={parallaxEnabled ? { y } : undefined}
      >
        <motion.div
          className="absolute inset-0"
          initial={initial}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduceMotion ? 0 : 1.1, ease: EASE.out }}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  )
}

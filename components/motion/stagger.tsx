'use client'

import { motion, useReducedMotion } from 'framer-motion'
import type { CSSProperties, ReactNode } from 'react'
import { STAGGER, VIEWPORT, staggerChild, staggerParent } from '@/lib/motion'

const STAGGER_TAGS = {
  div: motion.div,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  article: motion.article,
} as const

type StaggerTag = keyof typeof STAGGER_TAGS

/** Scroll-triggered container that staggers its `StaggerItem` children once. */
export function Stagger({
  children,
  className,
  delay = 0,
  stagger = STAGGER.base,
  amount = VIEWPORT.amount,
  once = true,
  as = 'div',
}: {
  children: ReactNode
  className?: string
  delay?: number
  stagger?: number
  amount?: number
  once?: boolean
  as?: StaggerTag
}) {
  const Component = STAGGER_TAGS[as] as typeof motion.div

  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount, margin: VIEWPORT.margin }}
      variants={staggerParent(stagger, delay)}
    >
      {children}
    </Component>
  )
}

export function StaggerItem({
  children,
  className,
  y = 20,
  scale,
  style,
  as = 'div',
}: {
  children: ReactNode
  className?: string
  y?: number
  scale?: number
  style?: CSSProperties
  as?: StaggerTag
}) {
  const reduceMotion = useReducedMotion()
  const Component = STAGGER_TAGS[as] as typeof motion.div

  return (
    <Component
      className={className}
      style={style}
      variants={reduceMotion ? { hidden: { opacity: 0 }, show: { opacity: 1 } } : staggerChild(y, { scale })}
    >
      {children}
    </Component>
  )
}

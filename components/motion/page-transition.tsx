'use client'

import { usePathname } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { EASE } from '@/lib/motion'

/**
 * Soft entry transition on every route change. The very first load is left
 * untouched so the hero owns the opening sequence, and exits are avoided so
 * browser history, scroll restoration and focus are never blocked.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  const firstRender = useRef(true)

  useEffect(() => {
    firstRender.current = false
  }, [])

  return (
    <motion.div
      key={pathname}
      initial={firstRender.current || reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE.out }}
      className="flex-1"
    >
      {children}
    </motion.div>
  )
}

'use client'

import { MotionConfig } from 'framer-motion'
import { DURATION, EASE } from '@/lib/motion'

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: DURATION.base, ease: EASE.out }}
    >
      {children}
    </MotionConfig>
  )
}

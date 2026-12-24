import type { Transition, Variants } from 'framer-motion'

type Bezier = [number, number, number, number]

/**
 * Central motion language for MEDYORA.
 * Every animated surface pulls duration, easing, stagger and viewport
 * thresholds from here so timing stays consistent across the platform.
 */
export const DURATION = {
  fast: 0.2,
  base: 0.45,
  slow: 0.7,
  cinematic: 1.1,
} as const

export const EASE = {
  /** Signature deceleration curve used for almost every reveal. */
  out: [0.22, 1, 0.36, 1] as Bezier,
  /** Symmetric curve for state swaps and tab content. */
  inOut: [0.65, 0, 0.35, 1] as Bezier,
  /** Soft settle for large media. */
  soft: [0.33, 1, 0.68, 1] as Bezier,
} as const

export const STAGGER = {
  tight: 0.04,
  base: 0.07,
  loose: 0.11,
} as const

/** Sections animate once as they enter; scrolling back never replays them. */
export const VIEWPORT = {
  once: true,
  amount: 0.18,
  margin: '0px 0px -10% 0px',
} as const

export const TRANSITION = {
  fast: { duration: DURATION.fast, ease: EASE.out } satisfies Transition,
  base: { duration: DURATION.base, ease: EASE.out } satisfies Transition,
  slow: { duration: DURATION.slow, ease: EASE.out } satisfies Transition,
  reveal: { duration: 0.75, ease: EASE.out } satisfies Transition,
  cinematic: { duration: DURATION.cinematic, ease: EASE.soft } satisfies Transition,
  swap: { duration: 0.35, ease: EASE.inOut } satisfies Transition,
  spring: { type: 'spring', stiffness: 340, damping: 34, mass: 0.85 } satisfies Transition,
  softSpring: { type: 'spring', stiffness: 180, damping: 26, mass: 0.9 } satisfies Transition,
} as const

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: TRANSITION.reveal },
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: TRANSITION.slow },
}

export const fadeLeft: Variants = {
  hidden: { opacity: 0, x: -26 },
  show: { opacity: 1, x: 0, transition: TRANSITION.reveal },
}

export const fadeRight: Variants = {
  hidden: { opacity: 0, x: 26 },
  show: { opacity: 1, x: 0, transition: TRANSITION.reveal },
}

/** Parent variant that staggers any child using the `hidden` / `show` keys. */
export function staggerParent(stagger: number = STAGGER.base, delayChildren = 0): Variants {
  return {
    hidden: {},
    show: {
      transition: { staggerChildren: stagger, delayChildren },
    },
  }
}

export function staggerChild(distance = 20, options: { scale?: number } = {}): Variants {
  const scale = options.scale
  return {
    hidden: {
      opacity: 0,
      y: distance,
      ...(scale !== undefined ? { scale } : {}),
    },
    show: {
      opacity: 1,
      y: 0,
      ...(scale !== undefined ? { scale: 1 } : {}),
      transition: TRANSITION.reveal,
    },
  }
}

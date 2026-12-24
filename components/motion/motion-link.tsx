'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'

/** Next.js Link wrapped in a motion component for hover and press feedback. */
export const MotionLink = motion.create(Link)

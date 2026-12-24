'use client'

import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { EASE } from '@/lib/motion'

/** Wraps a native select and draws a consistent chevron that reacts to focus. */
export function SelectShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('group/select relative', className)}>
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-[color,transform] duration-300 group-focus-within/select:text-gold group-focus-within/select:-translate-y-[28%]"
      >
        <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
          <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </span>
    </div>
  )
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
}: {
  label: string
  htmlFor: string
  error?: string
  hint?: string
  required?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={htmlFor} className="field-label">
        {label}
        {required && <span className="ml-1 text-gold">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>}
      {error && (
        <motion.p
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE.out }}
          className="text-xs font-medium text-destructive"
        >
          {error}
        </motion.p>
      )}
    </div>
  )
}

export function FormNotice({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'error' }) {
  return (
    <motion.div
      role={tone === 'error' ? 'alert' : 'note'}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE.out }}
      className={cn(
        'border-l-2 px-4 py-3 text-xs leading-relaxed',
        tone === 'error'
          ? 'border-destructive bg-destructive/5 text-destructive'
          : 'border-gold bg-secondary text-muted-foreground',
      )}
    >
      {children}
    </motion.div>
  )
}

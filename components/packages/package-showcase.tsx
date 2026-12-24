'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, ChevronDown, Minus } from 'lucide-react'
import { usePackageSelection } from '@/components/packages/package-selection'
import { EASE, TRANSITION } from '@/lib/motion'
import type { ServicePackage } from '@/lib/types'
import { cn } from '@/lib/utils'

export function PackageShowcase({ packages }: { packages: ServicePackage[] }) {
  const selection = usePackageSelection()
  const [localId, setLocalId] = useState('')
  const [compareOpen, setCompareOpen] = useState(false)
  const reduceMotion = useReducedMotion()

  const selectedId = selection ? selection.selectedId : localId
  const setSelectedId = selection ? selection.select : setLocalId

  const selectedPackage = packages.find((pkg) => pkg.id === selectedId) ?? null

  const allFeatures = useMemo(() => {
    const seen = new Set<string>()
    const ordered: string[] = []
    for (const pkg of packages) {
      for (const feature of pkg.features) {
        if (!seen.has(feature)) {
          seen.add(feature)
          ordered.push(feature)
        }
      }
    }
    return ordered
  }, [packages])

  return (
    <div>
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {packages.map((pkg, index) => {
          const featured = index === 1
          const selected = selectedId === pkg.id
          return (
            <motion.article
              key={pkg.id}
              layout
              whileHover={reduceMotion ? undefined : { y: -4 }}
              transition={TRANSITION.softSpring}
              className={cn(
                'relative flex flex-col border p-8 transition-[border-color,background-color,box-shadow] duration-300',
                featured
                  ? 'border-gold bg-primary text-primary-foreground'
                  : 'border-border bg-background',
                selected &&
                  (featured
                    ? 'shadow-[0_26px_60px_-30px_rgba(199,164,106,0.7)]'
                    : 'border-gold bg-secondary shadow-[0_24px_50px_-30px_rgba(7,27,51,0.5)]'),
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow">{pkg.name}</span>
                <span className="font-serif text-sm text-gold">
                  {String(pkg.tier).padStart(2, '0')}
                </span>
              </div>
              <h3 className={cn('mt-4 text-3xl', featured ? 'text-primary-foreground' : '')}>
                {pkg.tagline}
              </h3>
              <p
                className={cn(
                  'mt-3 text-sm leading-relaxed',
                  featured ? 'text-primary-foreground/70' : 'text-muted-foreground',
                )}
              >
                {pkg.description}
              </p>

              <div className="mt-5">
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSelectedId(selected ? '' : pkg.id)}
                  className={cn(
                    'group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors duration-300',
                    featured
                      ? 'text-primary-foreground/80 hover:text-gold'
                      : 'text-muted-foreground hover:text-gold',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-5 items-center justify-center border transition-colors duration-300',
                      selected
                        ? 'border-gold bg-gold text-primary'
                        : featured
                          ? 'border-primary-foreground/30'
                          : 'border-border group-hover:border-gold',
                    )}
                    aria-hidden="true"
                  >
                    <AnimatePresence initial={false}>
                      {selected && (
                        <motion.span
                          initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={TRANSITION.spring}
                          className="inline-flex"
                        >
                          <Check className="size-3.5" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                  {selected ? 'Selected for your quotation' : 'Select this package'}
                </button>
              </div>

              <ul className="mt-6 space-y-3 border-t border-current/10 pt-6">
                {pkg.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm leading-relaxed">
                    <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                    <span className={featured ? 'text-primary-foreground/85' : 'text-foreground'}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <Link
                  href="#quotation"
                  onClick={() => setSelectedId(pkg.id)}
                  className={cn(
                    'group inline-flex h-11 w-full items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all duration-300 active:scale-[0.98]',
                    featured
                      ? 'bg-gold text-primary hover:bg-gold-soft'
                      : 'border border-gold text-foreground hover:bg-gold hover:text-primary',
                  )}
                >
                  Request a quotation
                  <ArrowRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </motion.article>
          )
        })}
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-h-6 text-xs leading-relaxed text-muted-foreground" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {selectedPackage ? (
              <motion.span
                key={selectedPackage.id}
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: EASE.out }}
                className="inline-flex flex-wrap items-center gap-1.5"
              >
                <span className="inline-flex size-4 items-center justify-center rounded-full bg-gold text-primary">
                  <Check className="size-2.5" aria-hidden="true" />
                </span>
                <span className="font-medium text-foreground">{selectedPackage.name}</span> selected —
                it will be pre-filled in the quotation form below.
              </motion.span>
            ) : (
              <motion.span
                key="hint"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="inline-block"
              >
                Select a package above to pre-fill your quotation request, or compare all three below.
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={() => setCompareOpen((open) => !open)}
          aria-expanded={compareOpen}
          aria-controls="package-comparison"
          className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 border border-border px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground transition-colors duration-300 hover:border-gold hover:text-gold"
        >
          {compareOpen ? 'Hide comparison' : 'Compare all packages'}
          <motion.span
            aria-hidden="true"
            animate={{ rotate: compareOpen ? 180 : 0 }}
            transition={TRANSITION.fast}
            className="inline-flex"
          >
            <ChevronDown className="size-4" />
          </motion.span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {compareOpen && (
          <motion.div
            key="comparison"
            id="package-comparison"
            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE.out }}
            className="overflow-hidden"
          >
            <div className="mt-8 border border-border bg-background">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <caption className="sr-only">
                    Comparison of MEDYORA service package inclusions
                  </caption>
                  <thead>
                    <tr className="border-b border-border bg-secondary">
                      <th
                        scope="col"
                        className="px-5 py-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground"
                      >
                        Inclusions
                      </th>
                      {packages.map((pkg) => (
                        <th key={pkg.id} scope="col" className="px-5 py-4 align-top">
                          <span className="eyebrow">{pkg.name}</span>
                          <span className="mt-1 block font-serif text-lg leading-snug">
                            {pkg.tagline}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {allFeatures.map((feature) => (
                      <tr key={feature} className="border-b border-border last:border-b-0">
                        <th
                          scope="row"
                          className="px-5 py-3 text-sm font-normal leading-relaxed text-foreground"
                        >
                          {feature}
                        </th>
                        {packages.map((pkg) => {
                          const included = pkg.features.includes(feature)
                          return (
                            <td key={pkg.id} className="px-5 py-3">
                              {included ? (
                                <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-gold">
                                  <Check className="size-3.5" aria-hidden="true" />
                                  <span className="sr-only">Included</span>
                                </span>
                              ) : (
                                <span className="inline-flex size-6 items-center justify-center text-muted-foreground/60">
                                  <Minus className="size-3.5" aria-hidden="true" />
                                  <span className="sr-only">Not included</span>
                                </span>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-border px-5 py-4 text-xs leading-relaxed text-muted-foreground">
                Every package can be customised, and individual services can be requested on their
                own. MEDYORA does not publish fixed package prices — your coordinator prepares a
                personalised quotation.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

'use client'

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, HeartPulse, Search, ShieldCheck, Stethoscope, type LucideIcon } from 'lucide-react'
import { MotionLink } from '@/components/motion/motion-link'
import { inputClass } from "@/components/forms/field-styles"
import { EASE, TRANSITION } from '@/lib/motion'
import {
  SPECIALTY_CATEGORIES,
  SPECIALTY_CATEGORY_LABEL,
  type SpecialtyCategory,
  type SpecialtyWithCount,
} from '@/lib/types'
import { cn } from '@/lib/utils'

type Filter = 'all' | SpecialtyCategory

const CATEGORY_ICON: Record<SpecialtyCategory, LucideIcon> = {
  medical_surgical: Stethoscope,
  super_specialty: HeartPulse,
  ancillary: ShieldCheck,
}

export function SpecialtyDirectory({ specialties }: { specialties: SpecialtyWithCount[] }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [searchFocused, setSearchFocused] = useState(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const hash = window.location.hash.replace('#', '')
    if (SPECIALTY_CATEGORIES.some((category) => category.value === hash)) {
      setFilter(hash as SpecialtyCategory)
    }
  }, [])

  const counts = useMemo(() => {
    return SPECIALTY_CATEGORIES.reduce<Record<string, number>>((acc, category) => {
      acc[category.value] = specialties.filter((s) => s.category === category.value).length
      return acc
    }, {})
  }, [specialties])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return specialties.filter((specialty) => {
      if (filter !== 'all' && specialty.category !== filter) return false
      if (!needle) return true
      const haystack = [
        specialty.name,
        specialty.tagline,
        specialty.description,
        ...specialty.conditions,
        ...specialty.services,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })
  }, [specialties, query, filter])

  const tabs: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All specialties' },
    ...SPECIALTY_CATEGORIES.map((category) => ({ value: category.value as Filter, label: category.label })),
  ]

  return (
    <div>
      <div className="flex flex-col gap-5 border border-border bg-background p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-[21rem]">
          <label htmlFor="specialty-search" className="sr-only">
            Search specialties, conditions or services
          </label>
          <Search
            className={cn(
              'pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 transition-colors duration-200',
              searchFocused ? 'text-gold' : 'text-muted-foreground',
            )}
            aria-hidden="true"
          />
          <input
            id="specialty-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search a specialty, condition or service"
            className={cn(inputClass, 'pl-10')}
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gold"
            initial={false}
            animate={{ scaleX: searchFocused ? 1 : 0 }}
            transition={TRANSITION.base}
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Specialty categories">
          {tabs.map((tab) => {
            const active = filter === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.value)}
                className={cn(
                  'relative inline-flex h-9 items-center gap-2 border px-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 active:scale-[0.97]',
                  active
                    ? 'border-primary text-primary-foreground'
                    : 'border-border text-foreground hover:border-gold hover:text-gold',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="specialty-filter-pill"
                    transition={TRANSITION.softSpring}
                    className="absolute inset-0 bg-primary"
                    aria-hidden="true"
                  />
                )}
                <span className="relative">{tab.label}</span>
                <span className={cn('relative text-[10px]', active ? 'text-gold' : 'text-muted-foreground')}>
                  {tab.value === 'all' ? specialties.length : counts[tab.value] ?? 0}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <p aria-live="polite" className="mt-6 text-sm text-muted-foreground">
        <motion.span
          key={`${filtered.length}-${filter}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={TRANSITION.fast}
          className="inline-block"
        >
          {filtered.length} {filtered.length === 1 ? 'specialty' : 'specialties'} shown
        </motion.span>
      </p>

      <LayoutGroup>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filtered.length === 0 ? (
              <motion.div
                key="empty"
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={TRANSITION.base}
                className="col-span-full border border-dashed border-border px-6 py-16 text-center"
              >
                <p className="font-serif text-2xl">No specialty matches that search</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Try a broader term such as &ldquo;knee&rdquo;, &ldquo;heart&rdquo; or &ldquo;child&rdquo;,
                  or send your reports to a coordinator for guidance.
                </p>
              </motion.div>
            ) : (
              filtered.map((specialty, index) => {
                const Icon = CATEGORY_ICON[specialty.category]
                return (
                  <MotionLink
                    key={specialty.id}
                    href={`/specialties/${specialty.slug}`}
                    layout
                    initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: {
                        duration: reduceMotion ? 0 : 0.65,
                        delay: reduceMotion ? 0 : Math.min(index, 7) * 0.04,
                        ease: EASE.out,
                      },
                    }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.96, transition: { duration: 0.2, ease: EASE.out } }
                    }
                    whileHover={reduceMotion ? undefined : { y: -6 }}
                    transition={TRANSITION.softSpring}
                    className="group relative flex flex-col overflow-hidden border border-border bg-background p-6 transition-[border-color,box-shadow] duration-300 hover:border-gold/70 hover:shadow-[0_24px_48px_-28px_rgba(7,27,51,0.5)]"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 ease-out group-hover:scale-x-100"
                    />
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
                        {SPECIALTY_CATEGORY_LABEL[specialty.category]}
                      </span>
                      <span className="flex size-9 shrink-0 items-center justify-center border border-gold/40 text-gold transition-colors duration-300 group-hover:bg-primary">
                        <Icon
                          className="size-4 transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-110"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                    <h2 className="mt-3 text-[1.45rem] leading-snug text-foreground">{specialty.name}</h2>
                    {specialty.tagline && (
                      <p className="mt-2 font-serif text-base italic leading-snug text-muted-foreground">
                        {specialty.tagline}
                      </p>
                    )}
                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {specialty.description}
                    </p>
                    <span className="mt-auto flex items-center justify-between pt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground">
                      <span>
                        {specialty.doctor_count} {specialty.doctor_count === 1 ? 'doctor' : 'doctors'} listed
                      </span>
                      <ArrowUpRight
                        className="size-4 text-gold transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </MotionLink>
                )
              })
            )}
          </AnimatePresence>
        </div>
      </LayoutGroup>
    </div>
  )
}

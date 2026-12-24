'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { RotateCcw, Search } from 'lucide-react'
import { DoctorCard } from '@/components/doctors/doctor-card'
import { SelectShell } from "@/components/forms/form-controls"
import { inputClass, selectClass } from "@/components/forms/field-styles"
import { TRANSITION } from '@/lib/motion'
import type { DoctorWithSpecialties, Specialty } from '@/lib/types'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 12

function roleOf(doctor: DoctorWithSpecialties) {
  const designation = doctor.designation ?? ''
  const head = designation.split(/[-–—]/)[0]?.trim()
  return head || 'Consultant'
}

export function DoctorDirectory({
  doctors,
  specialties,
  initialSpecialty = '',
  initialQuery = '',
}: {
  doctors: DoctorWithSpecialties[]
  specialties: Pick<Specialty, 'id' | 'slug' | 'name'>[]
  initialSpecialty?: string
  initialQuery?: string
}) {
  const [query, setQuery] = useState(initialQuery)
  const [specialtySlug, setSpecialtySlug] = useState(initialSpecialty)
  const [role, setRole] = useState('')
  const [page, setPage] = useState(1)
  const [searchFocused, setSearchFocused] = useState(false)

  const roles = useMemo(() => {
    const set = new Set(doctors.map(roleOf))
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [doctors])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return doctors.filter((doctor) => {
      const matchesSpecialty =
        !specialtySlug || doctor.specialties.some((s) => s.slug === specialtySlug)
      const matchesRole = !role || roleOf(doctor) === role
      if (!matchesSpecialty || !matchesRole) return false
      if (!needle) return true
      const haystack = [
        doctor.full_name,
        doctor.designation,
        doctor.subspecialty,
        doctor.qualifications,
        doctor.department,
        ...doctor.specialties.map((s) => s.name),
        ...doctor.areas_of_expertise,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })
  }, [doctors, query, specialtySlug, role])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const hasFilters = Boolean(query || specialtySlug || role)

  function update<T>(setter: (value: T) => void, value: T) {
    setter(value)
    setPage(1)
  }

  function reset() {
    setQuery('')
    setSpecialtySlug('')
    setRole('')
    setPage(1)
  }

  return (
    <div>
      <div className="border border-border bg-background p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr_auto] lg:items-end">
          <div className="flex flex-col gap-2">
            <label htmlFor="doctor-search" className="field-label">
              Search doctors
            </label>
            <div className="relative">
              <Search
                className={cn(
                  'pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 transition-colors duration-200',
                  searchFocused ? 'text-gold' : 'text-muted-foreground',
                )}
                aria-hidden="true"
              />
              <input
                id="doctor-search"
                type="search"
                value={query}
                onChange={(event) => update(setQuery, event.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder="Name, expertise or qualification"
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
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="doctor-specialty" className="field-label">
              Specialty
            </label>
            <SelectShell>
              <select
                id="doctor-specialty"
                value={specialtySlug}
                onChange={(event) => update(setSpecialtySlug, event.target.value)}
                className={selectClass}
              >
                <option value="">All specialties</option>
                {specialties.map((specialty) => (
                  <option key={specialty.id} value={specialty.slug}>
                    {specialty.name}
                  </option>
                ))}
              </select>
            </SelectShell>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="doctor-role" className="field-label">
              Designation
            </label>
            <SelectShell>
              <select
                id="doctor-role"
                value={role}
                onChange={(event) => update(setRole, event.target.value)}
                className={selectClass}
              >
                <option value="">All designations</option>
                {roles.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </SelectShell>
          </div>

          <motion.button
            type="button"
            onClick={reset}
            disabled={!hasFilters}
            whileTap={hasFilters ? { scale: 0.96 } : undefined}
            transition={TRANSITION.fast}
            className="group inline-flex h-11 items-center justify-center gap-2 border border-border px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw
              className="size-3.5 transition-transform duration-500 group-enabled:group-hover:-rotate-180"
              aria-hidden="true"
            />
            Reset
          </motion.button>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-3">
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {filtered.length === 0 ? (
            'No doctors match your search.'
          ) : (
            <motion.span
              key={`${safePage}-${filtered.length}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={TRANSITION.fast}
              className="inline-block"
            >
              Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of{' '}
              {filtered.length} doctors
            </motion.span>
          )}
        </p>
        <p className="text-xs text-muted-foreground">
          Sourced from the hospital&apos;s official doctor directory
        </p>
      </div>

      <LayoutGroup>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence>
            {visible.length > 0 ? (
              visible.map((doctor, index) => (
                <DoctorCard key={doctor.id} doctor={doctor} index={index} />
              ))
            ) : (
              <motion.div
                key="empty"
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={TRANSITION.base}
                className="col-span-full border border-dashed border-border px-6 py-16 text-center"
              >
                <p className="font-serif text-2xl">No doctors match those filters</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Try a shorter name, clear the specialty filter, or send us your enquiry and a
                  coordinator will identify the right specialist for you.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-6 inline-flex h-10 items-center border border-gold px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground transition-all duration-300 hover:bg-gold hover:text-primary active:scale-[0.97]"
                >
                  Clear filters
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </LayoutGroup>

      {totalPages > 1 && (
        <nav aria-label="Doctor directory pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage === 1}
            className="h-10 border border-border px-4 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all duration-200 hover:border-gold active:scale-95 disabled:opacity-40"
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPage(item)}
              aria-current={item === safePage ? 'page' : undefined}
              className={cn(
                'size-10 border text-xs font-semibold transition-all duration-200 active:scale-95',
                item === safePage
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border hover:border-gold',
              )}
            >
              {item}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
            className="h-10 border border-border px-4 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all duration-200 hover:border-gold active:scale-95 disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      )}
    </div>
  )
}

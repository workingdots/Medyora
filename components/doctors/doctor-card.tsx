'use client'

import { ArrowUpRight } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { MotionLink } from '@/components/motion/motion-link'
import { DoctorPhoto } from '@/components/site/doctor-photo'
import { EASE, TRANSITION } from '@/lib/motion'
import type { DoctorWithSpecialties } from '@/lib/types'

export function DoctorCard({
  doctor,
  index = 0,
}: {
  doctor: DoctorWithSpecialties
  index?: number
}) {
  const primary = doctor.specialties[0]
  const reduceMotion = useReducedMotion()

  return (
    <MotionLink
      href={`/doctors/${doctor.slug}`}
      layout
      initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
          duration: reduceMotion ? 0 : 0.7,
          delay: reduceMotion ? 0 : Math.min(index, 7) * 0.045,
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
      className="group flex h-full flex-col border border-border bg-background transition-[border-color,box-shadow] duration-300 hover:border-gold/70 hover:shadow-[0_24px_48px_-28px_rgba(6,52,62,0.5)]"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
        <DoctorPhoto
          src={doctor.photo_url}
          name={doctor.full_name}
          className="size-full group-hover:scale-[1.06]"
        />
        {primary && (
          <span className="absolute left-4 top-4 bg-primary/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold backdrop-blur-sm">
            {primary.name}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-[1.35rem] leading-snug text-foreground">{doctor.full_name}</h3>
        {doctor.subspecialty && (
          <p className="mt-1 text-sm leading-snug text-muted-foreground">{doctor.subspecialty}</p>
        )}
        {doctor.qualifications && (
          <p className="mt-3 text-xs font-medium uppercase tracking-[0.08em] text-ink-soft">
            {doctor.qualifications}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between pt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">
          View profile
          <ArrowUpRight
            className="size-4 text-gold transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </div>
      </div>
    </MotionLink>
  )
}

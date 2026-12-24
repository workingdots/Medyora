'use client'

import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { MediaImage } from '@/components/site/media-image'
import { EASE, TRANSITION } from '@/lib/motion'
import { cn } from '@/lib/utils'

const SCENES = [
  {
    id: 'arrival',
    tab: 'Arrival',
    title: 'Met at the airport',
    caption:
      'A coordinated pickup receives you and your family at Mangalore International Airport and brings you to your stay or the hospital.',
    src: '/images/assistance.webp',
    alt: 'A MEDYORA patient coordinator welcoming an international couple arriving at the airport',
  },
  {
    id: 'stay',
    tab: 'Your stay',
    title: 'A calm base near the hospital',
    caption:
      'We shortlist accommodation around your budget, treatment length and how close you would like to be to the hospital.',
    src: '/images/travel.webp',
    alt: 'A calm coastal terrace with coconut palms overlooking the Arabian Sea near Mangalore',
  },
  {
    id: 'visits',
    tab: 'Hospital visits',
    title: 'Between appointments',
    caption:
      'Local transport for outpatient visits, investigations and discharge is arranged around your schedule.',
    src: '/images/consultation.webp',
    alt: 'A specialist discussing treatment notes with an international patient couple',
  },
] as const

export function StayGallery() {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const reduceMotion = useReducedMotion()
  const active = SCENES[index]

  function select(next: number) {
    if (next === index) return
    setDirection(next > index ? 1 : -1)
    setIndex(next)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, current: number) {
    let target: number | null = null
    if (event.key === 'ArrowRight') target = (current + 1) % SCENES.length
    if (event.key === 'ArrowLeft') target = (current - 1 + SCENES.length) % SCENES.length
    if (event.key === 'Home') target = 0
    if (event.key === 'End') target = SCENES.length - 1
    if (target === null) return
    event.preventDefault()
    select(target)
    requestAnimationFrame(() => tabRefs.current[target]?.focus())
  }

  return (
    <div>
      <div
        role="tabpanel"
        id={`stay-panel-${active.id}`}
        aria-labelledby={`stay-tab-${active.id}`}
        className="relative aspect-[4/3] overflow-hidden bg-secondary lg:aspect-[16/10]"
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={active.id}
            custom={direction}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
            transition={{ duration: reduceMotion ? 0.2 : 0.75, ease: EASE.soft }}
            className="absolute inset-0"
          >
            <MediaImage
              src={active.src}
              alt={active.alt}
              sizes="(min-width: 1024px) 72vw, 100vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary via-primary/25 to-transparent"
        />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`caption-${active.id}`}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE.out }}
            className="absolute bottom-0 left-0 right-0 max-w-2xl p-6 text-primary-foreground sm:p-8"
          >
            <span className="eyebrow">Illustrative · {active.tab}</span>
            <p className="mt-2 font-serif text-2xl leading-snug sm:text-3xl">{active.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-primary-foreground/75">{active.caption}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div
        role="tablist"
        aria-label="Travel and stay scenes"
        className="mt-4 grid grid-cols-3 gap-2"
      >
        {SCENES.map((scene, sceneIndex) => {
          const selected = sceneIndex === index
          return (
            <button
              key={scene.id}
              ref={(node) => {
                tabRefs.current[sceneIndex] = node
              }}
              type="button"
              role="tab"
              id={`stay-tab-${scene.id}`}
              aria-selected={selected}
              aria-controls={`stay-panel-${scene.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(sceneIndex)}
              onKeyDown={(event) => handleKeyDown(event, sceneIndex)}
              className={cn(
                'relative border px-4 pb-4 pt-3 text-left transition-colors duration-300',
                selected
                  ? 'border-gold bg-secondary text-foreground'
                  : 'border-border bg-background text-muted-foreground hover:border-gold/60 hover:text-foreground',
              )}
            >
              <span className="block font-serif text-[11px] tracking-[0.2em] text-gold">
                {String(sceneIndex + 1).padStart(2, '0')}
              </span>
              <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.14em] sm:text-xs">
                {scene.tab}
              </span>
              {selected && (
                <motion.span
                  layoutId="stay-gallery-indicator"
                  transition={TRANSITION.softSpring}
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-gold"
                  aria-hidden="true"
                />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

'use client'

import { useId, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from 'framer-motion'
import { CalendarClock, Lock, Stethoscope, UserRound, Video } from 'lucide-react'
import { EASE, STAGGER, TRANSITION } from '@/lib/motion'
import { cn } from '@/lib/utils'

const PHASES = [
  {
    id: 'pre_treatment',
    tab: 'Before treatment',
    eyebrow: 'Before treatment',
    title: 'Pre-treatment consultation',
    icon: Stethoscope,
    intro:
      'For patients living abroad who would like specialist input before making travel decisions.',
    features: [
      'Select the medical specialty and preferred doctor',
      'Request a consultation from your home country',
      'Share relevant medical information through an approved secure process',
      'We coordinate a video meeting with the doctor',
      'Discuss treatment options and receive preliminary guidance',
      'Discuss estimated treatment costs where available',
    ],
  },
  {
    id: 'post_treatment',
    tab: 'After treatment',
    eyebrow: 'After treatment',
    title: 'Post-treatment follow-up',
    icon: CalendarClock,
    intro:
      'For patients who have returned home and want to continue the conversation with their treating doctor.',
    features: [
      'Request a follow-up consultation with the treating doctor',
      'Discuss recovery progress after returning home',
      'Clarify discharge instructions and precautions',
      'Review medication-related questions',
      'Coordinate follow-up investigations with the hospital',
      'Continue communication with the treating doctor',
    ],
  },
] as const

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: STAGGER.tight, delayChildren: 0.08 } },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, x: -10 },
  show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE.out } },
}

function CallTile({
  icon: Icon,
  label,
  place,
  delay,
}: {
  icon: typeof UserRound
  label: string
  place: string
  delay: number
}) {
  const reduceMotion = useReducedMotion()
  const levels = [0.55, 0.95, 0.4, 0.8, 0.6]

  return (
    <div className="border border-primary-foreground/15 bg-primary-foreground/[0.04] p-4">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/50 text-gold">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-gold">
            {label}
          </span>
          <span className="block text-[11px] text-primary-foreground/60">{place}</span>
        </span>
      </div>
      <div className="mt-5 flex h-10 items-end gap-1.5" aria-hidden="true">
        {levels.map((level, index) => (
          <span key={index} className="flex h-full flex-1 items-end justify-center">
            <motion.span
              className="h-full w-1.5 origin-bottom rounded-full bg-gold/80"
              style={{ height: `${level * 100}%` }}
              animate={reduceMotion ? undefined : { scaleY: [0.35, 1, 0.55, 0.9, 0.4] }}
              transition={
                reduceMotion
                  ? undefined
                  : {
                      duration: 1.7 + index * 0.18,
                      repeat: Infinity,
                      repeatType: 'mirror',
                      ease: 'easeInOut',
                      delay: delay + index * 0.1,
                    }
              }
            />
          </span>
        ))}
      </div>
    </div>
  )
}

function BookingSequence() {
  const reduceMotion = useReducedMotion()
  const steps = [
    'Consultation request submitted',
    'Coordinator confirms with the hospital',
    'Joining details shared securely',
  ]

  return (
    <ol className="mt-7 space-y-3">
      {steps.map((step, index) => (
        <motion.li
          key={step}
          className="flex items-center gap-3 text-xs leading-relaxed text-primary-foreground/75"
          initial={reduceMotion ? false : { opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.45, delay: index * 0.1, ease: EASE.out }}
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-gold/50 font-serif text-[11px] text-gold">
            {index + 1}
          </span>
          {step}
        </motion.li>
      ))}
    </ol>
  )
}

export function ConsultationExperience() {
  const [phaseIndex, setPhaseIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const reduceMotion = useReducedMotion()
  const pillId = useId()
  const active = PHASES[phaseIndex]

  function selectPhase(next: number) {
    if (next === phaseIndex) return
    setDirection(next > phaseIndex ? 1 : -1)
    setPhaseIndex(next)
  }

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let target: number | null = null
    if (event.key === 'ArrowRight') target = (index + 1) % PHASES.length
    if (event.key === 'ArrowLeft') target = (index - 1 + PHASES.length) % PHASES.length
    if (event.key === 'Home') target = 0
    if (event.key === 'End') target = PHASES.length - 1
    if (target === null) return
    event.preventDefault()
    selectPhase(target)
    requestAnimationFrame(() => tabRefs.current[target]?.focus())
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
      <div>
        <div
          role="tablist"
          aria-label="Consultation type"
          className="inline-grid grid-cols-2 gap-1 border border-border bg-background p-1"
        >
          {PHASES.map((phase, index) => {
            const selected = index === phaseIndex
            return (
              <button
                key={phase.id}
                ref={(node) => {
                  tabRefs.current[index] = node
                }}
                type="button"
                role="tab"
                id={`video-tab-${phase.id}`}
                aria-selected={selected}
                aria-controls={`video-panel-${phase.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectPhase(index)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={cn(
                  'relative inline-flex h-11 items-center justify-center px-5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300',
                  selected ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {selected && (
                  <motion.span
                    layoutId={pillId}
                    transition={TRANSITION.softSpring}
                    className="absolute inset-0 bg-primary"
                    aria-hidden="true"
                  />
                )}
                <span className="relative">{phase.tab}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 border border-border bg-background p-8 lg:p-10">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={active.id}
              id={`video-panel-${active.id}`}
              role="tabpanel"
              aria-labelledby={`video-tab-${active.id}`}
              custom={direction}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction >= 0 ? 24 : -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction >= 0 ? -24 : 24 }}
              transition={{ duration: reduceMotion ? 0.15 : 0.32, ease: EASE.out }}
            >
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center border border-gold/50 text-gold">
                  <active.icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <span className="eyebrow">{active.eyebrow}</span>
                  <h2 className="mt-1 text-2xl">{active.title}</h2>
                </div>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{active.intro}</p>
              <motion.ul
                key={`list-${active.id}`}
                variants={listVariants}
                initial="hidden"
                animate="show"
                className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2"
              >
                {active.features.map((item) => (
                  <motion.li
                    key={item}
                    variants={itemVariants}
                    className="flex items-start gap-3 text-sm leading-relaxed text-foreground"
                  >
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                    {item}
                  </motion.li>
                ))}
              </motion.ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="relative overflow-hidden border border-gold/25 bg-primary p-6 text-primary-foreground lg:p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="eyebrow">How it is arranged</span>
          <span className="border border-primary-foreground/20 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-primary-foreground/60">
            Illustrative
          </span>
        </div>

        <div className="relative mt-6 grid grid-cols-2 gap-3">
          <CallTile icon={UserRound} label="Patient" place="From home country" delay={0} />
          <CallTile icon={Stethoscope} label="Specialist" place="Mangalore, India" delay={0.4} />
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold bg-primary text-gold"
          >
            <Video className="size-4" />
          </span>
        </div>

        <BookingSequence />

        <div className="mt-7 flex items-start gap-3 border-t border-primary-foreground/10 pt-5 text-xs leading-relaxed text-primary-foreground/65">
          <Lock className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
          <p>
            No meeting link is created here. Joining details are shared only after the doctor and
            hospital confirm your appointment, through an approved channel.
          </p>
        </div>
      </div>
    </div>
  )
}

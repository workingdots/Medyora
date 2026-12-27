'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion'
import { ChevronDown, Menu, X } from 'lucide-react'
import { MotionLink } from '@/components/motion/motion-link'
import { EASE, TRANSITION } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { MAIN_NAV, SERVICE_NAV } from '@/lib/site'

const MOBILE_NAV = [...MAIN_NAV.slice(0, 2), ...SERVICE_NAV, ...MAIN_NAV.slice(2)]

function Wordmark({ light = false }: { light?: boolean }) {
  const reduceMotion = useReducedMotion()

  return (
    <MotionLink
      href="/"
      className="group flex items-baseline gap-2"
      aria-label="MEDYORA home"
      initial={reduceMotion ? false : { opacity: 0, x: -14 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.65, ease: EASE.out, delay: 0.08 }}
    >
      <span
        className={cn(
          'font-serif text-[1.55rem] leading-none tracking-[0.24em] transition-colors',
          light ? 'text-foreground' : 'text-primary-foreground',
        )}
      >
        MEDYORA
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'h-1.5 w-1.5 rounded-full transition-[transform,background-color] duration-300 group-hover:scale-150',
          light ? 'bg-gold-deep' : 'bg-gold',
        )}
      />
    </MotionLink>
  )
}

export function SiteHeader() {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const servicesRef = useRef<HTMLDivElement>(null)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (value) => {
    setScrolled(value > 16)
  })

  useEffect(() => {
    setScrolled(window.scrollY > 16)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setServicesOpen(false)
  }, [pathname])

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (servicesRef.current && !servicesRef.current.contains(event.target as Node)) {
        setServicesOpen(false)
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setServicesOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  const servicesActive = SERVICE_NAV.some((item) => isActive(item.href))
  const solid = scrolled || mobileOpen || servicesOpen
  // The homepage intro is a light sky wash, so the bar uses ink while it floats transparently.
  const overSky = pathname === '/' && !solid
  const indicatorClass = overSky ? 'bg-gold-deep' : 'bg-gold'
  const navLinkClass = (active: boolean) =>
    cn(
      'relative text-[13px] font-medium tracking-[0.02em] transition-colors',
      overSky
        ? active
          ? 'text-gold-deep'
          : 'text-foreground/80 hover:text-gold-deep'
        : active
          ? 'text-gold'
          : 'text-primary-foreground/80 hover:text-gold',
    )

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div
        initial={reduceMotion ? false : { y: -18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.65, ease: EASE.out }}
        className={cn(
          'border-b transition-[background-color,border-color,box-shadow] duration-500',
          solid
            ? 'border-primary-foreground/10 bg-primary/95 shadow-[0_22px_50px_-30px_rgba(0,0,0,0.7)] backdrop-blur-md'
            : 'border-transparent bg-transparent',
        )}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
          <Wordmark light={overSky} />

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {MAIN_NAV.slice(0, 2).map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={navLinkClass(active)}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="primary-nav-indicator"
                      transition={TRANSITION.softSpring}
                      className={cn(
                        'absolute -bottom-1.5 left-0 right-0 h-px',
                        indicatorClass,
                      )}
                    />
                  )}
                </Link>
              )
            })}

            <div className="relative" ref={servicesRef}>
              <button
                type="button"
                onClick={() => setServicesOpen((open) => !open)}
                aria-expanded={servicesOpen}
                aria-haspopup="true"
                className={cn(navLinkClass(servicesActive), 'flex items-center gap-1')}
              >
                Patient Services
                <motion.span
                  aria-hidden="true"
                  animate={{ rotate: servicesOpen ? 180 : 0 }}
                  transition={TRANSITION.fast}
                  className="inline-flex"
                >
                  <ChevronDown className="size-3.5" />
                </motion.span>
                {servicesActive && (
                  <motion.span
                    layoutId="primary-nav-indicator"
                    transition={TRANSITION.softSpring}
                    className={cn('absolute -bottom-1.5 left-0 right-0 h-px', indicatorClass)}
                  />
                )}
              </button>

              <AnimatePresence>
                {servicesOpen && (
                  <motion.div
                    initial={
                      reduceMotion
                        ? { opacity: 1, x: '-50%' }
                        : { opacity: 0, y: -10, scale: 0.97, x: '-50%' }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
                    exit={
                      reduceMotion
                        ? { opacity: 0, x: '-50%' }
                        : { opacity: 0, y: -8, scale: 0.97, x: '-50%' }
                    }
                    transition={{ duration: 0.24, ease: EASE.out }}
                    className="absolute left-1/2 top-[calc(100%+22px)] w-[340px] origin-top border border-primary-foreground/10 bg-primary p-2 shadow-2xl shadow-primary/40"
                  >
                    {SERVICE_NAV.map((item, index) => (
                      <motion.div
                        key={item.href}
                        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28, delay: 0.04 + index * 0.035, ease: EASE.out }}
                      >
                        <Link
                          href={item.href}
                          aria-current={isActive(item.href) ? 'page' : undefined}
                          className={cn(
                            'group block px-4 py-3 transition-colors hover:bg-primary-foreground/5',
                            isActive(item.href) && 'bg-primary-foreground/5',
                          )}
                        >
                          <span className="block text-sm font-medium text-primary-foreground transition-colors group-hover:text-gold">
                            {item.label}
                          </span>
                          <span className="mt-1 block text-xs leading-relaxed text-primary-foreground/60">
                            {item.description}
                          </span>
                        </Link>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {MAIN_NAV.slice(2).map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={navLinkClass(active)}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="primary-nav-indicator"
                      transition={TRANSITION.softSpring}
                      className={cn(
                        'absolute -bottom-1.5 left-0 right-0 h-px',
                        indicatorClass,
                      )}
                    />
                  )}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            <MotionLink
              href="/appointment"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={TRANSITION.fast}
              className={cn(
                'hidden h-10 items-center border px-5 text-[12px] font-semibold uppercase tracking-[0.18em] transition-colors sm:inline-flex',
                overSky
                  ? 'border-primary text-primary hover:bg-primary hover:text-primary-foreground'
                  : 'border-gold text-gold hover:bg-gold hover:text-primary',
              )}
            >
              Request Appointment
            </MotionLink>
            <motion.button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              whileTap={{ scale: 0.94 }}
              className={cn(
                'inline-flex size-11 items-center justify-center border transition-colors lg:hidden',
                overSky
                  ? 'border-foreground/25 text-foreground hover:border-gold-deep hover:text-gold-deep'
                  : 'border-primary-foreground/20 text-primary-foreground hover:border-gold hover:text-gold',
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mobileOpen ? 'close' : 'open'}
                  initial={reduceMotion ? false : { opacity: 0, rotate: -45, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, rotate: 45, scale: 0.8 }}
                  transition={{ duration: 0.18, ease: EASE.out }}
                  className="inline-flex"
                >
                  {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              id="mobile-nav"
              initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={reduceMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.32, ease: EASE.out }}
              className="overflow-hidden border-t border-primary-foreground/10 bg-primary lg:hidden"
            >
              <nav aria-label="Mobile" className="section-shell flex max-h-[calc(100svh-72px)] flex-col overflow-y-auto py-4">
                {MOBILE_NAV.map((item, index) => (
                  <motion.div
                    key={item.href}
                    initial={reduceMotion ? false : { opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.05 + index * 0.035, ease: EASE.out }}
                  >
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                      className={cn(
                        'flex items-center justify-between border-b border-primary-foreground/10 py-3 text-[15px] text-primary-foreground/85 transition-colors hover:text-gold',
                        isActive(item.href) && 'text-gold',
                      )}
                    >
                      {item.label}
                      {isActive(item.href) && (
                        <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                      )}
                    </Link>
                  </motion.div>
                ))}
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 + MOBILE_NAV.length * 0.035, ease: EASE.out }}
                >
                  <Link
                    href="/appointment"
                    className="mt-4 inline-flex h-11 w-full items-center justify-center border border-gold text-[12px] font-semibold uppercase tracking-[0.18em] text-gold transition-colors hover:bg-gold hover:text-primary"
                  >
                    Request Appointment
                  </Link>
                </motion.div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </header>
  )
}

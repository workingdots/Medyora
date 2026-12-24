'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { LogOut, Menu, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { EASE } from '@/lib/motion'
import { cn } from '@/lib/utils'

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ href: '/admin', label: 'Dashboard' }],
  },
  {
    label: 'Directory',
    items: [
      { href: '/admin/doctors', label: 'Doctors' },
      { href: '/admin/specialties', label: 'Specialties' },
      { href: '/admin/credentials', label: 'Experience & qualifications' },
      { href: '/admin/availability', label: 'Availability' },
    ],
  },
  {
    label: 'Patient requests',
    items: [
      { href: '/admin/appointments', label: 'Appointment enquiries' },
      { href: '/admin/video-consultations', label: 'Video consultations' },
      { href: '/admin/enquiries', label: 'Patient enquiries' },
      { href: '/admin/quotations', label: 'Customised quotations' },
    ],
  },
  {
    label: 'Services & content',
    items: [
      { href: '/admin/packages', label: 'Packages & travel services' },
      { href: '/admin/hospital', label: 'Hospital network' },
      { href: '/admin/content', label: 'Website content' },
    ],
  },
]

function NavLinks({ onNavigate, indicatorId }: { onNavigate?: () => void; indicatorId: string }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Admin sections" className="space-y-6">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-foreground/40">
            {group.label}
          </p>
          <ul className="mt-2 space-y-0.5">
            {group.items.map((item) => {
              const active =
                item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative block border-l-2 border-transparent px-3 py-2 text-[13px] leading-snug transition-colors duration-200',
                      active
                        ? 'bg-primary-foreground/5 text-gold'
                        : 'text-primary-foreground/70 hover:border-primary-foreground/30 hover:text-primary-foreground',
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={indicatorId}
                        aria-hidden="true"
                        className="absolute inset-y-0 -left-0.5 w-0.5 bg-gold"
                        transition={{ type: 'spring', stiffness: 380, damping: 34, mass: 0.7 }}
                      />
                    )}
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export function AdminNav({ email, fullName, role }: { email: string; fullName: string | null; role: string }) {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  async function signOut() {
    setSigningOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <>
      <div className="flex items-center justify-between border-b border-primary-foreground/10 bg-primary px-5 py-4 text-primary-foreground lg:hidden">
        <Link href="/admin" className="flex items-baseline gap-2">
          <span className="font-serif text-lg tracking-[0.24em]">MEDYORA</span>
          <span className="size-1.5 rounded-full bg-gold" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close admin menu' : 'Open admin menu'}
          className="inline-flex size-9 items-center justify-center border border-primary-foreground/20"
        >
          {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            key="admin-mobile-nav"
            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE.inOut }}
            className="overflow-hidden border-b border-primary-foreground/10 bg-primary text-primary-foreground lg:hidden"
          >
            <div className="flex max-h-[calc(100dvh-4.5rem)] flex-col">
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">
                <NavLinks indicatorId="admin-nav-mobile" onNavigate={() => setMobileOpen(false)} />
              </div>
              <div className="shrink-0 border-t border-primary-foreground/10 px-5 py-4">
                <p className="text-xs text-primary-foreground/60">{fullName || email}</p>
                <p className="text-[10px] uppercase tracking-[0.16em] text-gold">{role}</p>
                <button
                  type="button"
                  onClick={signOut}
                  disabled={signingOut}
                  className="mt-3 inline-flex h-9 items-center gap-2 border border-primary-foreground/20 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-foreground/80 transition-colors hover:border-gold hover:text-gold"
                >
                  <LogOut className="size-3.5" aria-hidden="true" />
                  {signingOut ? 'Signing out' : 'Sign out'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col overflow-hidden bg-primary px-4 py-6 text-primary-foreground lg:flex">
        <Link href="/admin" className="flex shrink-0 items-baseline gap-2 px-3">
          <span className="font-serif text-xl tracking-[0.24em]">MEDYORA</span>
          <span className="size-1.5 rounded-full bg-gold" />
        </Link>
        <p className="mt-1.5 shrink-0 px-3 text-[10px] uppercase tracking-[0.18em] text-primary-foreground/45">
          Team dashboard
        </p>

        <div className="mt-7 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
          <NavLinks indicatorId="admin-nav-desktop" />
        </div>

        <div className="mt-6 shrink-0 border-t border-primary-foreground/10 px-3 pt-4">
          <p className="truncate text-xs text-primary-foreground/70">{fullName || email}</p>
          <p className="text-[10px] uppercase tracking-[0.16em] text-gold">{role}</p>
          <div className="mt-3 flex flex-col gap-2">
            <Link href="/" className="text-[11px] text-primary-foreground/60 underline-offset-4 hover:text-gold hover:underline">
              View public website
            </Link>
            <button
              type="button"
              onClick={signOut}
              disabled={signingOut}
              className="inline-flex h-9 w-fit items-center gap-2 border border-primary-foreground/20 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-foreground/80 transition-colors hover:border-gold hover:text-gold"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              {signingOut ? 'Signing out' : 'Sign out'}
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

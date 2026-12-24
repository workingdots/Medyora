import Link from 'next/link'
import { CheckCircle2, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: { href: string; label: string }
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl leading-tight text-foreground sm:text-4xl">{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className="inline-flex h-10 shrink-0 items-center justify-center bg-primary px-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {action.label}
        </Link>
      )}
    </div>
  )
}

export function Panel({
  title,
  description,
  children,
  className,
  actions,
}: {
  title?: string
  description?: string
  children: React.ReactNode
  className?: string
  actions?: React.ReactNode
}) {
  return (
    <section className={cn('border border-border bg-background', className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-6 py-4">
          <div>
            {title && <h2 className="text-xl leading-snug">{title}</h2>}
            {description && (
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
            )}
          </div>
          {actions}
        </header>
      )}
      <div className="p-6">{children}</div>
    </section>
  )
}

export function AdminNotice({ saved, error }: { saved?: string; error?: string }) {
  if (!saved && !error) return null
  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-3 border-l-2 px-4 py-3 text-sm leading-relaxed',
        error
          ? 'border-destructive bg-destructive/5 text-destructive'
          : 'border-gold bg-secondary text-foreground',
      )}
    >
      {error ? (
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
      )}
      <span>{error ? error : 'Changes saved.'}</span>
    </div>
  )
}

type Tone = 'gold' | 'navy' | 'muted' | 'danger'

const TONE_CLASSES: Record<Tone, string> = {
  gold: 'border-gold/60 bg-gold/10 text-foreground',
  navy: 'border-primary bg-primary text-primary-foreground',
  muted: 'border-border bg-secondary text-muted-foreground',
  danger: 'border-destructive/40 bg-destructive/10 text-destructive',
}

export function StatusPill({ label, tone = 'muted' }: { label: string; tone?: Tone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]',
        TONE_CLASSES[tone],
      )}
    >
      {label}
    </span>
  )
}

export const thClass =
  'px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground'
export const tdClass = 'px-4 py-3 align-top text-sm text-foreground'
export const tableClass = 'w-full border-collapse text-left'

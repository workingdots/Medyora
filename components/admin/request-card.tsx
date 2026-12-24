import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { updateRequestAction } from '@/app/admin/actions'
import { StatusPill } from '@/components/admin/ui'
import { SelectShell } from "@/components/forms/form-controls"
import { selectClass, textareaClass } from "@/components/forms/field-styles"
import { formatDate, formatPreferredDate } from '@/lib/format'

export type PatientSummary = {
  full_name: string
  email: string
  whatsapp: string
  country: string
  age: number | null
  gender: string | null
}

export function RequestCard({
  kind,
  id,
  reference,
  createdAt,
  status,
  statusLabel,
  statusOptions,
  patient,
  rows,
  message,
  extra,
  adminNotes,
  redirectTo,
}: {
  kind: 'appointment' | 'video' | 'enquiry' | 'quotation'
  id: string
  reference: string
  createdAt: string
  status: string
  statusLabel: string
  statusOptions: { value: string; label: string }[]
  patient: PatientSummary | null
  rows: { label: string; value: string }[]
  message?: { label: string; text: string | null }
  extra?: React.ReactNode
  adminNotes: string | null
  redirectTo: string
}) {
  const whatsappDigits = patient?.whatsapp?.replace(/[^\d]/g, '') ?? ''

  return (
    <article className="border border-border bg-background transition-colors duration-300 hover:border-gold/50">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
        <div>
          <p className="font-serif text-2xl tracking-[0.04em] text-foreground">{reference}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Received {formatDate(createdAt, true)} IST</p>
        </div>
        <StatusPill label={statusLabel} tone={status === 'new' || status === 'new_enquiry' || status === 'new_request' ? 'gold' : 'muted'} />
      </header>

      <div className="grid gap-8 px-6 py-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-5">
          <div>
            <h3 className="text-xl leading-snug">{patient?.full_name ?? 'Patient details unavailable'}</h3>
            {patient && (
              <ul className="mt-3 space-y-2 text-sm text-foreground">
                <li className="flex items-center gap-2">
                  <MapPin className="size-4 shrink-0 text-gold" aria-hidden="true" />
                  {patient.country}
                  {patient.age ? ` · ${patient.age} years` : ''}
                  {patient.gender ? ` · ${patient.gender}` : ''}
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="size-4 shrink-0 text-gold" aria-hidden="true" />
                  <a href={`mailto:${patient.email}`} className="break-all underline-offset-4 hover:text-gold hover:underline">
                    {patient.email}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="size-4 shrink-0 text-gold" aria-hidden="true" />
                  {patient.whatsapp}
                </li>
                {whatsappDigits.length >= 8 && (
                  <li>
                    <a
                      href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hello ${patient.full_name}, this is MEDYORA regarding your request ${reference}.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-2 border border-gold px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-gold hover:text-primary"
                    >
                      <MessageCircle className="size-3.5" aria-hidden="true" />
                      Message on WhatsApp
                    </a>
                  </li>
                )}
              </ul>
            )}
          </div>

          {message && (
            <div className="border-l-2 border-gold bg-secondary p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {message.label}
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground">
                {message.text || '—'}
              </p>
            </div>
          )}
        </div>

        <div>
          <dl className="grid overflow-hidden border-l border-t border-border sm:grid-cols-2">
            {rows.map((row) => (
              <div key={row.label} className="border-b border-r border-border bg-background p-4">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {row.label}
                </dt>
                <dd className="mt-1 text-sm leading-snug text-foreground">{row.value}</dd>
              </div>
            ))}
          </dl>
          {extra && <div className="mt-4">{extra}</div>}
        </div>
      </div>

      <form action={updateRequestAction} className="grid gap-4 border-t border-border bg-secondary/60 px-6 py-5 lg:grid-cols-[200px_1fr_auto] lg:items-end">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="redirectTo" value={redirectTo} />
        <div>
          <label htmlFor={`status-${id}`} className="field-label">
            Update status
          </label>
          <SelectShell className="mt-2">
            <select id={`status-${id}`} name="status" defaultValue={status} className={selectClass}>
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </SelectShell>
        </div>
        <div>
          <label htmlFor={`notes-${id}`} className="field-label">
            Internal notes
          </label>
          <textarea
            id={`notes-${id}`}
            name="admin_notes"
            defaultValue={adminNotes ?? ''}
            placeholder="Hospital confirmation, coordinator follow-ups, reschedule details…"
            className={`${textareaClass} mt-2 min-h-[70px]`}
          />
        </div>
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center bg-primary px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Save update
        </button>
      </form>
    </article>
  )
}

export { formatPreferredDate }

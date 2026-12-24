'use client'

import { useState } from 'react'
import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'

export function DoctorPhoto({
  src,
  name,
  className,
  sizes = '(min-width: 1024px) 25vw, 50vw',
}: {
  src: string | null
  name: string
  className?: string
  sizes?: string
}) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading')

  if (!src || status === 'error') {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-primary text-gold',
          className,
        )}
        aria-hidden="true"
      >
        <span className="font-serif text-4xl tracking-[0.12em]">{initials(name)}</span>
      </div>
    )
  }

  return (
    <>
      {status === 'loading' && (
        <span aria-hidden="true" className="absolute inset-0 overflow-hidden bg-secondary">
          <span className="skeleton-shimmer absolute inset-0" />
          <span className="absolute inset-0 flex items-center justify-center font-serif text-4xl tracking-[0.12em] text-gold/40">
            {initials(name)}
          </span>
        </span>
      )}
      {/* Official doctor photographs are served from the hospital's directory. */}
      <img
        src={src}
        alt={`Portrait of ${name}`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        sizes={sizes}
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        className={cn(
          'bg-secondary object-cover object-top transition-[opacity,transform] duration-700 ease-out',
          status === 'loaded' ? 'opacity-100' : 'opacity-0',
          className,
        )}
      />
    </>
  )
}

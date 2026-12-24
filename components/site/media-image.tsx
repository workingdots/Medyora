'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * next/image with a soft fade-in once decoded and a quiet brand fallback
 * if the asset cannot be loaded.
 */
export function MediaImage({
  src,
  alt,
  sizes,
  priority = false,
  className,
}: {
  src: string
  alt: string
  sizes?: string
  priority?: boolean
  className?: string
}) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading')
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const image = imageRef.current
    if (image?.complete) {
      setStatus(image.naturalWidth > 0 ? 'loaded' : 'error')
    }
  }, [])

  if (status === 'error') {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn('absolute inset-0 bg-primary', className)}
      />
    )
  }

  return (
    <Image
      ref={imageRef}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      onLoad={() => setStatus('loaded')}
      onError={() => setStatus('error')}
      className={cn(
        'object-cover transition-[opacity,transform] duration-700 ease-out',
        status === 'loaded' ? 'opacity-100' : 'opacity-0',
        className,
      )}
    />
  )
}

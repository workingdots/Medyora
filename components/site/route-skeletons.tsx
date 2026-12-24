import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

function Shimmer({ className }: { className?: string }) {
  return (
    <div className={cn('relative overflow-hidden bg-secondary', className)}>
      <span className="skeleton-shimmer absolute inset-0" aria-hidden="true" />
    </div>
  )
}

export function PageHeroSkeleton() {
  return (
    <section className="border-b border-gold/25 bg-primary pt-[72px]">
      <div className="section-shell py-14 sm:py-16 lg:py-20">
        <div className="h-3 w-40 animate-pulse bg-primary-foreground/10" />
        <div className="mt-7 h-12 w-full max-w-2xl animate-pulse bg-primary-foreground/10" />
        <div className="mt-4 h-4 w-full max-w-xl animate-pulse bg-primary-foreground/10" />
      </div>
    </section>
  )
}

export function DirectorySkeleton({
  cards = 8,
  columns = 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}: {
  cards?: number
  columns?: string
}) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading listings</span>
      <div className="border border-border bg-background p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr_auto] lg:items-end">
          <div>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-2 h-11 w-full" />
          </div>
          <div>
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-2 h-11 w-full" />
          </div>
          <div>
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-2 h-11 w-full" />
          </div>
          <Skeleton className="h-11 w-full lg:w-24" />
        </div>
      </div>
      <div className="mt-8 flex justify-between gap-4">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-4 w-36" />
      </div>
      <div className={cn('mt-6 grid gap-6', columns)}>
        {Array.from({ length: cards }).map((_, index) => (
          <div key={index} className="border border-border bg-background">
            <Shimmer className="aspect-[4/5] w-full" />
            <div className="space-y-3 p-6">
              <Skeleton className="h-6 w-4/5" />
              <Skeleton className="h-4 w-3/5" />
              <Skeleton className="h-3 w-2/5" />
              <div className="flex items-center justify-between pt-3">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="size-4 rounded-none" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ProfileSkeleton() {
  return (
    <div role="status" aria-live="polite" className="grid gap-12 lg:grid-cols-[380px_1fr] lg:gap-16">
      <span className="sr-only">Loading profile</span>
      <div>
        <Shimmer className="aspect-[4/5] w-full border border-border" />
        <Skeleton className="mt-6 h-28 w-full" />
      </div>
      <div className="space-y-5">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-full max-w-2xl" />
        <Skeleton className="h-4 w-full max-w-xl" />
        <Skeleton className="h-4 w-3/4 max-w-lg" />
        <div className="grid gap-4 pt-6 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full rounded-none" />
          ))}
        </div>
      </div>
    </div>
  )
}

import { DirectorySkeleton, PageHeroSkeleton } from '@/components/site/route-skeletons'

export default function SpecialtiesLoading() {
  return (
    <main>
      <PageHeroSkeleton />
      <section className="bg-background py-14 lg:py-20">
        <div className="section-shell">
          <DirectorySkeleton cards={6} columns="sm:grid-cols-2 lg:grid-cols-3" />
        </div>
      </section>
    </main>
  )
}

import { DirectorySkeleton, PageHeroSkeleton } from '@/components/site/route-skeletons'

export default function DoctorsLoading() {
  return (
    <main>
      <PageHeroSkeleton />
      <section className="bg-background py-14 lg:py-20">
        <div className="section-shell">
          <DirectorySkeleton cards={8} columns="sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" />
        </div>
      </section>
    </main>
  )
}

import { PageHeroSkeleton, ProfileSkeleton } from '@/components/site/route-skeletons'

export default function DoctorProfileLoading() {
  return (
    <main>
      <PageHeroSkeleton />
      <section className="bg-background py-14 lg:py-20">
        <div className="section-shell">
          <ProfileSkeleton />
        </div>
      </section>
    </main>
  )
}

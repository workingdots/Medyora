import type { Metadata } from 'next'
import { AdminNav } from '@/components/admin/admin-nav'
import { MotionProvider } from '@/components/motion/motion-provider'
import { PageTransition } from '@/components/motion/page-transition'
import { requireAdmin } from '@/lib/admin'

export const metadata: Metadata = {
  title: 'Team Dashboard',
  robots: { index: false, follow: false },
}

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const member = await requireAdmin()

  return (
    <MotionProvider>
      <div className="min-h-screen bg-secondary lg:flex">
        <AdminNav email={member.email} fullName={member.full_name} role={member.role} />
        <div className="min-w-0 flex-1">
          <PageTransition>
            <div className="mx-auto w-full max-w-6xl space-y-7 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
              {children}
            </div>
          </PageTransition>
        </div>
      </div>
    </MotionProvider>
  )
}

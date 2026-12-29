import { BrandIntro } from '@/components/home/brand-intro'
import { MotionProvider } from '@/components/motion/motion-provider'
import { PageTransition } from '@/components/motion/page-transition'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsappFloat } from '@/components/site/whatsapp-float'
import { getSiteContent } from '@/lib/queries'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getSiteContent()

  return (
    <MotionProvider>
      <div className="flex min-h-screen flex-col bg-background">
        <SiteHeader />
        <PageTransition>{children}</PageTransition>
        <SiteFooter content={content} />
        <WhatsappFloat number={content.contact.whatsapp} />
        <BrandIntro />
      </div>
    </MotionProvider>
  )
}

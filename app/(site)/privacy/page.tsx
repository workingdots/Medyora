import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/site/page-hero'

export const metadata: Metadata = {
  title: 'Privacy Notice',
  description:
    'How MEDYORA collects, uses, stores and protects the information you share through appointment requests, video consultation requests and enquiries.',
}

const SECTIONS = [
  {
    title: 'Information we collect',
    body: 'When you submit an appointment request, video consultation request, quotation request or patient enquiry, we collect your name, country of residence, email address, WhatsApp number, age and gender where you provide them, along with the details of your enquiry and any preferences you share.',
  },
  {
    title: 'How we use it',
    body: 'We use your information only to respond to your enquiry, coordinate with the hospital about your request, arrange the services you ask us to coordinate and keep you updated. We do not sell your information or use it for advertising.',
  },
  {
    title: 'How it is stored',
    body: 'Enquiries are stored in a private database accessible only to authorised MEDYORA staff through a protected team dashboard. Patient records and medical information are not publicly readable, and references generated for enquiries are random codes rather than sequential numbers.',
  },
  {
    title: 'Sharing with the hospital',
    body: 'To coordinate your request, relevant details are shared with the treating hospital or doctor. Medical reports are requested later through an approved secure process rather than this website.',
  },
  {
    title: 'What this website does not do',
    body: 'This website does not ask for payment details, does not store medical documents in a public location, and does not create confirmed appointments automatically. Confirmations are communicated by your coordinator after the hospital agrees the schedule.',
  },
  {
    title: 'Your choices',
    body: 'You can ask a coordinator to correct or delete the information associated with your enquiry reference number, or to stop contacting you, by sending a request through the contact page with your reference number.',
  },
]

export default function PrivacyPage() {
  return (
    <main>
      <PageHero
        eyebrow="Privacy notice"
        title="Your information, handled with care"
        intro="This notice explains, in plain language, what MEDYORA does with the information you share on this website."
        breadcrumb={[{ href: '/', label: 'Home' }]}
      />
      <section className="bg-background py-16 lg:py-20">
        <div className="section-shell max-w-3xl">
          <div className="space-y-10">
            {SECTIONS.map((section) => (
              <div key={section.title} className="border-t border-border pt-6">
                <h2 className="text-2xl">{section.title}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{section.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 border-l-2 border-gold bg-secondary p-5 text-sm leading-relaxed text-muted-foreground">
            For any privacy question, send an enquiry through the{' '}
            <Link href="/contact" className="font-medium text-foreground underline underline-offset-4 hover:text-gold">
              contact page
            </Link>{' '}
            quoting your enquiry reference number.
          </div>
        </div>
      </section>
    </main>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

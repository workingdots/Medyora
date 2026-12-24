import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Building2, HeartHandshake } from 'lucide-react'
import { Parallax } from '@/components/motion/parallax'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { CtaBand } from '@/components/site/cta-band'
import { MediaImage } from '@/components/site/media-image'
import { PageHero } from '@/components/site/page-hero'
import { Reveal } from '@/components/site/reveal'
import { SectionHeading } from '@/components/site/section-heading'
import { getSiteContent } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Why MEDYORA',
  description:
    'Dedicated patient coordination, specialist selection, transparent treatment estimate coordination, video consultations, travel support and follow-up — the MEDYORA difference.',
}

const REASONS = [
  {
    title: 'Dedicated patient coordination',
    body: 'You work with one coordinator who knows your file, your questions and your timeline — not a call centre. They speak with the hospital on your behalf and keep you informed at each stage.',
  },
  {
    title: 'Access to a network of healthcare providers',
    body: 'MEDYORA begins with an initial hospital collaboration in Mangalore and is built to coordinate across a wider network of hospitals and specialists as the MEDYORA network grows.',
  },
  {
    title: 'Assistance in selecting appropriate specialists',
    body: 'Sending reports to the right department matters. We review what you share and help identify the specialty — and where possible the doctor — best suited to your concern.',
  },
  {
    title: 'Transparent treatment estimate coordination',
    body: 'We request written treatment estimates from the hospital when they are available, explain what an estimate does and does not include, and keep hospital charges separate from MEDYORA service packages.',
  },
  {
    title: 'International patient support',
    body: 'From time-zone friendly communication to practical guidance for first-time visitors to India, our support is designed for patients travelling from the Gulf and other international markets.',
  },
  {
    title: 'Pre-treatment video consultation coordination',
    body: 'Meet the specialist by video before deciding to travel. We schedule the consultation with the hospital and confirm it with you before anything is final.',
  },
  {
    title: 'Post-treatment follow-up coordination',
    body: 'Once you are home, we help arrange follow-up video conversations, clarify discharge instructions and coordinate any follow-up investigations the doctor advises.',
  },
  {
    title: 'Accommodation and travel assistance',
    body: 'Airport pickup, accommodation near the hospital, local transport and practical travel guidance can be included in your journey plan.',
  },
  {
    title: 'Family and accompanying-person support',
    body: 'Families travelling with a patient need care too. We plan for accompanying persons — from accommodation to daily logistics — so they can focus on being present.',
  },
]

const DIVISION = {
  medyora: [
    'Listening to your concern and coordinating your enquiry',
    'Helping identify the appropriate specialty and doctor',
    'Scheduling consultations and confirming them with the hospital',
    'Coordinating treatment estimates, travel and accommodation requests',
    'Keeping you informed before, during and after your visit',
  ],
  hospital: [
    'Medical assessment, diagnosis and treatment decisions',
    'Setting treatment charges and issuing official estimates',
    'Doctor availability and appointment confirmation',
    'Admission, clinical care, discharge and prescriptions',
    'Decisions on what procedures each department offers',
  ],
}

export default async function WhyMedyoraPage() {
  const content = await getSiteContent()

  return (
    <main>
      <PageHero
        eyebrow="Why MEDYORA"
        title="Healthcare abroad, without the guesswork"
        intro="An international diagnosis is a heavy decision on its own. MEDYORA exists to make the path around it calmer, clearer and accountable."
        breadcrumb={[{ href: '/', label: 'Home' }]}
      />

      <section className="bg-background py-16 lg:py-24">
        <div className="section-shell grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal direction="left" className="relative">
            <div className="lg:sticky lg:top-24">
              <Parallax className="aspect-[4/5]">
                <MediaImage
                  src="/images/hero.webp"
                  alt="A MEDYORA coordinator guiding an international patient through a hospital atrium"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                />
              </Parallax>
            </div>
          </Reveal>

          <div>
            <SectionHeading
              eyebrow="The MEDYORA difference"
              title="Nine commitments that shape every journey"
              intro="Each one is practical rather than promotional. If something is not yet verified or available, we say so."
            />

            <Stagger as="ol" className="mt-12 border-t border-border" stagger={0.05} amount={0.05}>
              {REASONS.map((reason, index) => (
                <StaggerItem as="li" key={reason.title} className="border-b border-border py-7">
                  <div className="flex gap-5">
                    <span className="mt-1 font-serif text-sm tracking-[0.18em] text-gold">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="text-[1.4rem] leading-snug">{reason.title}</h3>
                      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
                        {reason.body}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-secondary py-16 lg:py-24">
        <div className="section-shell">
          <SectionHeading
            eyebrow="Clear roles"
            title="What MEDYORA coordinates, and what the hospital delivers"
            intro="Medical care is delivered by the hospital and its doctors. MEDYORA coordinates the journey around it. Keeping that line clear is how trust is built."
          />

          <Stagger className="mt-12 grid gap-6 lg:grid-cols-2" stagger={0.1}>
            <StaggerItem className="border border-gold/60 bg-background p-8 lg:p-10">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center border border-gold/50 text-gold">
                  <HeartHandshake className="size-5" aria-hidden="true" />
                </span>
                <h3 className="text-2xl">MEDYORA coordinates</h3>
              </div>
              <ul className="mt-6 space-y-3.5">
                {DIVISION.medyora.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </StaggerItem>

            <StaggerItem className="border border-border bg-background p-8 lg:p-10">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center border border-border text-ink-soft">
                  <Building2 className="size-5" aria-hidden="true" />
                </span>
                <h3 className="text-2xl">The hospital delivers</h3>
              </div>
              <ul className="mt-6 space-y-3.5">
                {DIVISION.hospital.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-ink-soft/50" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </StaggerItem>
          </Stagger>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link
              href="/patient-assistance"
              className="group inline-flex items-center gap-2 text-sm font-medium underline-offset-8 hover:text-gold hover:underline"
            >
              See the assistance we provide at every stage
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              href="/packages"
              className="group inline-flex items-center gap-2 text-sm font-medium underline-offset-8 hover:text-gold hover:underline"
            >
              Packages & treatment estimates
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <CtaBand whatsapp={content.contact.whatsapp} />
    </main>
  )
}

// Directory and content data is always rendered fresh from the database.
export const revalidate = 0

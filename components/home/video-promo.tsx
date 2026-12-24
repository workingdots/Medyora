import Link from 'next/link'
import { ArrowRight, Video } from 'lucide-react'
import { Parallax } from '@/components/motion/parallax'
import { Stagger, StaggerItem } from '@/components/motion/stagger'
import { MediaImage } from '@/components/site/media-image'
import { Reveal } from '@/components/site/reveal'
import type { SiteContent } from '@/lib/types'

export function VideoPromo({ content }: { content: SiteContent['video_consultation'] }) {
  return (
    <section className="overflow-hidden bg-primary text-primary-foreground">
      <div className="grid lg:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-16 sm:px-8 lg:px-12 lg:py-24 xl:pl-[max(3rem,calc((100vw-80rem)/2+3rem))]">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="rule-gold" aria-hidden="true" />
              <span className="eyebrow">One-to-one video consultations</span>
            </div>
            <h2 className="mt-6 max-w-[16ch] text-balance text-3xl leading-[1.12] sm:text-4xl lg:text-[2.9rem]">
              {content.headline}
            </h2>
            <p className="mt-5 max-w-lg text-pretty font-serif text-lg italic text-gold">
              {content.subheadline}
            </p>
          </Reveal>

          <Stagger className="mt-8 grid gap-6 sm:grid-cols-2" stagger={0.08}>
            <StaggerItem>
              <h3 className="text-lg text-primary-foreground">Before treatment</h3>
              <p className="mt-2 text-sm leading-relaxed text-primary-foreground/70">
                Speak with the specialist from your home country, discuss treatment options and
                receive preliminary guidance before travelling.
              </p>
            </StaggerItem>
            <StaggerItem>
              <h3 className="text-lg text-primary-foreground">After treatment</h3>
              <p className="mt-2 text-sm leading-relaxed text-primary-foreground/70">
                Follow up on recovery, discharge instructions and medication questions with the
                treating doctor after you return home.
              </p>
            </StaggerItem>
          </Stagger>

          <Reveal delay={0.12}>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/video-consultation"
                className="group inline-flex h-12 items-center gap-2 bg-gold px-7 text-[12px] font-semibold uppercase tracking-[0.18em] text-primary transition-all duration-300 hover:bg-gold-soft active:scale-[0.98]"
              >
                <Video
                  className="size-4 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
                  aria-hidden="true"
                />
                Request a video consultation
              </Link>
              <span className="text-xs leading-relaxed text-primary-foreground/55">
                Scheduled with the hospital and confirmed by your coordinator.
              </span>
            </div>
          </Reveal>
        </div>

        <div className="relative min-h-[340px] lg:min-h-[560px]">
          <Parallax className="absolute inset-0" distance={30} revealScale={1.06}>
            <MediaImage
              src="/images/video-consultation.webp"
              alt="An international patient speaking with an Indian doctor over a video consultation from home"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </Parallax>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-primary/70 via-transparent to-transparent"
          />
          <Reveal
            direction="up"
            delay={0.2}
            className="absolute bottom-6 left-6 right-6 z-[2] sm:right-auto sm:max-w-sm"
          >
            <div className="flex items-center gap-3 bg-primary/85 px-5 py-4 backdrop-blur-sm">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/60 text-gold">
                <ArrowRight className="size-4" aria-hidden="true" />
              </span>
              <p className="text-xs leading-relaxed text-primary-foreground/80">
                No meeting links are issued until the doctor and hospital confirm the appointment.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

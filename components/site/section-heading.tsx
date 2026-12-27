import { GoldRule } from '@/components/motion/gold-rule'
import { Reveal } from '@/components/site/reveal'
import { cn } from '@/lib/utils'

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = 'left',
  tone = 'light',
  className,
}: {
  eyebrow: string
  title: React.ReactNode
  intro?: React.ReactNode
  align?: 'left' | 'center'
  tone?: 'light' | 'dark'
  className?: string
}) {
  return (
    <div
      className={cn(
        'max-w-3xl',
        align === 'center' && 'mx-auto text-center',
        className,
      )}
    >
      <div className={cn('flex items-center gap-3', align === 'center' && 'justify-center')}>
        <GoldRule />
        <span className={cn('eyebrow', tone === 'light' && 'text-gold-deep')}>{eyebrow}</span>
      </div>
      <Reveal y={22} delay={0.05}>
        <h2
          className={cn(
            'mt-5 text-balance text-3xl leading-[1.15] sm:text-4xl lg:text-[2.75rem]',
            tone === 'dark' ? 'text-primary-foreground' : 'text-foreground',
          )}
        >
          {title}
        </h2>
      </Reveal>
      {intro && (
        <Reveal y={16} delay={0.14}>
          <p
            className={cn(
              'mt-5 text-pretty text-[15px] leading-relaxed sm:text-base',
              tone === 'dark' ? 'text-primary-foreground/70' : 'text-muted-foreground',
            )}
          >
            {intro}
          </p>
        </Reveal>
      )}
    </div>
  )
}

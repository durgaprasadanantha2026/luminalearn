import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react'
import { type ReactNode } from 'react'

import { cx } from '../lib/cx'

/** Serif title with the reference's italic aside, e.g. "Menu (autumn)". */
export function PageHeader({ title, aside, intro, children }: { title: string; aside?: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="container-page pt-10 pb-10 md:pt-16 md:pb-14">
      <h1 className="font-display text-center text-display text-balance">
        <span className="inline-block animate-rise">{title}</span>
        {aside && (
          <span className="mt-1 block animate-rise text-[0.62em] text-ink-2 italic [animation-delay:120ms]" style={{ fontWeight: 400 }}>
            {aside}
          </span>
        )}
      </h1>
      {intro && <p className="mx-auto mt-6 max-w-2xl animate-fade-up text-center text-[1.0625rem] text-pretty text-muted [animation-delay:200ms]">{intro}</p>}
      {children}
    </header>
  )
}

export function SectionHeading({ title, aside, action, className, id }: { title: string; aside?: string; action?: ReactNode; className?: string; id?: string }) {
  return (
    <div className={cx('flex flex-wrap items-end justify-between gap-x-6 gap-y-3', className)}>
      <h2 id={id} className="font-display text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)]">
        {title}
        {aside && <span className="ml-3 align-[0.12em] text-[0.55em] font-normal text-ink-2 italic">{aside}</span>}
      </h2>
      {action}
    </div>
  )
}

const badgeTones = {
  neutral: 'bg-sand text-ink-2',
  outline: 'border border-line-strong text-ink-2',
  ember: 'bg-ember-soft text-ember-deep',
  success: 'bg-success-soft text-success',
  danger: 'bg-danger-soft text-danger',
  ink: 'bg-ink text-paper',
} as const

export function Badge({ tone = 'neutral', children, className, title }: { tone?: keyof typeof badgeTones; children: ReactNode; className?: string; title?: string }) {
  return (
    <span title={title} className={cx('round inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-medium whitespace-nowrap', badgeTones[tone], className)}>
      {children}
    </span>
  )
}

/** Fades and lifts its children in the first time they scroll into view. */
export function Reveal({ delay = 0, y = 18, ...rest }: HTMLMotionProps<'div'> & { delay?: number; y?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    />
  )
}
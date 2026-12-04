import type { ReactNode } from 'react'

type SectionFrameProps = {
  id: string
  number: string
  eyebrow: string
  title: string
  description: string
  children: ReactNode
  tone?: 'light' | 'dark' | 'deep'
}

export function SectionFrame({
  id,
  number,
  eyebrow,
  title,
  description,
  children,
  tone = 'light',
}: SectionFrameProps) {

  const isDark = tone !== 'light'

  const backgroundClasses = {
    light: 'bg-paper text-ink',
    dark: 'bg-ink-soft text-paper',
    deep: 'bg-ink-deep text-paper',
  }

  return (
    <section
      className={`px-4 py-24 -scroll-mt-6 mobile:section-gutter mobile:-scroll-mt-4 ${backgroundClasses[tone]}`}
      id={id}
      aria-labelledby={`${id}-title`}
      tabIndex={-1}
    >
      <div className="mb-8 flex justify-between mobile:mb-12">
        <div className="max-w-2xl">
          <p className={`mb-5 flex items-center gap-[.7rem] text-[.62rem] font-bold uppercase tracking-[.13em] ${isDark ? 'text-paper-muted' : 'text-[#52636a]'}`}><span className={isDark ? 'text-sun' : 'text-race'}>{number}</span>{eyebrow}</p>
          <h2 id={`${id}-title`} className="mb-4 max-w-160 font-display text-[clamp(2.3rem,10vw,3.5rem)] font-medium leading-none tracking-[-.065em] mobile:text-[clamp(2.2rem,4.4vw,4.6rem)]">{title}</h2>
          <p className={`mb-0 max-w-136 text-[.82rem] leading-[1.75] mobile:text-[.9rem] ${isDark ? 'text-[#b5bfba]' : 'text-[#59686c]'}`}>{description}</p>
        </div>
      </div>
      {children}
    </section>
  )
}
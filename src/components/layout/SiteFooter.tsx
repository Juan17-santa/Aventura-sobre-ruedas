export function SiteFooter() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-[#0d171c] px-4 py-4 text-paper mobile:section-gutter mobile:gap-6 mobile:py-5">
      <a className="inline-flex min-h-11 items-center gap-[.65rem] whitespace-nowrap no-underline" href="#garage">
        <span className="grid size-8 place-items-center rounded-full bg-sun font-display text-[.65rem] font-bold tracking-tighter text-ink" aria-hidden="true">AR</span>
        <span className="font-display text-[.84rem] font-bold leading-[1.05] tracking-[-.035em]">Aventura <span className="block text-[.62rem] font-normal tracking-[.02em] text-[#91a09b]">sobre ruedas</span></span>
      </a>
      <a className="inline-flex min-h-11 items-center text-xs text-paper no-underline hover:text-sun" href="#garage">Volver al inicio <span className="ml-1 text-sun" aria-hidden="true">↑</span></a>
    </footer>
  )
}
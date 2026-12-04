import { useEffect, useId, useRef, useState } from 'react'
import { Menu, Smartphone, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { sections } from '../../app/sections'
import { MobileAppDialog } from './MobileAppDialog'

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const menuId = useId()
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!menuOpen) return
    const wide = window.matchMedia('(min-width: 64rem)')
    const closeOnResize = () => { if (wide.matches) setMenuOpen(false) }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || dialogRef.current?.open || event.defaultPrevented) return
      setMenuOpen(false)
      toggleRef.current?.focus()
    }

    wide.addEventListener('change', closeOnResize)
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      wide.removeEventListener('change', closeOnResize)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  function selectSection(id: string) {
    setMenuOpen(false)
    document.getElementById(id)?.focus({ preventScroll: true })
  }

  const openApp = () => dialogRef.current?.showModal()
  const appButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-sun/55 px-3 text-sm font-bold text-sun hover:bg-sun hover:text-ink'

  return (
    <header className="absolute inset-x-0 top-0 z-20 border-b border-paper/15 bg-ink/50 text-paper">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-3 focus:z-30 focus:bg-paper focus:p-3 focus:text-ink">Saltar al contenido</a>
      <div className="mx-auto flex min-h-18 max-w-[100rem] items-center justify-between gap-3 px-[max(1rem,env(safe-area-inset-left))] py-2 pr-[max(1rem,env(safe-area-inset-right))] mobile:px-[clamp(1.25rem,5vw,5.5rem)]">
        <a className="inline-flex min-h-11 shrink-0 items-center gap-[.65rem] whitespace-nowrap no-underline" href="#garage" onClick={() => selectSection('garage')} aria-label="Aventura sobre ruedas, inicio">
          <span className="grid size-8 place-items-center rounded-full bg-sun font-display text-[.65rem] font-bold tracking-tighter text-ink" aria-hidden="true">AR</span>
          <span className="font-display text-[.84rem] font-bold leading-[1.05] tracking-[-.035em]">Aventura <span className="block text-[.62rem] font-normal tracking-[.02em] text-paper-muted">sobre ruedas</span></span>
        </a>
        <nav className="hidden items-center gap-[clamp(.85rem,2vw,2rem)] lg:flex" aria-label="Navegación principal">
          {sections.map((section) => (
            <a href={`#${section.id}`} key={section.id} onClick={() => selectSection(section.id)} className="inline-flex min-h-11 items-center whitespace-nowrap text-sm text-paper-muted hover:text-sun">{section.label}</a>
          ))}
        </nav>
        <div className="hidden shrink-0 items-center gap-6 lg:flex">
          <a className="hidden min-h-11 items-center gap-2 text-xs hover:text-sun xl:inline-flex" href="#adventure" onClick={() => selectSection('adventure')}>
            <span className="size-[.42rem] rounded-full bg-race" aria-hidden="true" /> Sigue la ruta
          </a>
          <button type="button" aria-haspopup="dialog" onClick={openApp} className={appButton}><Smartphone size={17} aria-hidden="true" /> Aplicación móvil</button>
        </div>
        <button ref={toggleRef} type="button" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-controls={menuId} aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)} className="grid size-11 shrink-0 place-items-center rounded-sm border border-paper/25 text-paper hover:text-sun lg:hidden">
          {menuOpen ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
        </button>
      </div>
      <motion.nav
        data-lenis-prevent
        id={menuId} aria-label="Navegación principal" aria-hidden={!menuOpen} inert={!menuOpen}
        initial={false} animate={menuOpen ? 'open' : 'closed'}
        variants={{ open: { opacity: 1, y: 0, visibility: 'visible' }, closed: { opacity: 0, y: reduceMotion ? 0 : -8, transitionEnd: { visibility: 'hidden' } } }}
        transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-b border-line-dark bg-ink px-[clamp(1rem,5vw,3rem)] pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl lg:hidden"
      >
        {sections.map((section) => (
          <a href={`#${section.id}`} key={section.id} onClick={() => selectSection(section.id)} className="flex min-h-11 items-center border-b border-line-dark py-2 text-sm text-paper hover:text-sun">{section.label}</a>
        ))}
        <button type="button" aria-haspopup="dialog" onClick={openApp} className={`${appButton} mt-3 w-full`}><Smartphone size={17} aria-hidden="true" /> Aplicación móvil</button>
      </motion.nav>
      <MobileAppDialog dialogRef={dialogRef} />
    </header>
  )
}
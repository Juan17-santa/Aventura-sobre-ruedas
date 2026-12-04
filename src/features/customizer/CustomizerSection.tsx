import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Maximize, Minus, Plus } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { CustomizerControls } from './CustomizerControls'
import { original } from './configuration'
import type { Customization, ViewAction, ViewCommand } from './configuration'

const CarScene = lazy(() => import('./CarScene'))

const viewButtons = [
  { action: 'left', label: 'Girar a la izquierda', Icon: ArrowLeft },
  { action: 'right', label: 'Girar a la derecha', Icon: ArrowRight },
  { action: 'in', label: 'Acercar', Icon: Plus },
  { action: 'out', label: 'Alejar', Icon: Minus },
  { action: 'reset', label: 'Restablecer vista', Icon: Maximize },
] as const

class ViewerBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed
      ? <p role="status" className="absolute inset-0 grid place-items-center p-6 text-center">No se pudo abrir la vista 3D. Recarga la página para reintentar.</p>
      : this.props.children
  }
}

export function CustomizerSection({ config, onChange, canStart, onStart }: {
  config: Customization
  onChange: (config: Customization) => void
  canStart: boolean
  onStart: () => void
}) {
  const [view, setView] = useState<ViewCommand>({ action: 'reset', sequence: 0 })
  const [active, setActive] = useState(false)
  const [ready, setReady] = useState(false)
  const viewer = useRef<HTMLDivElement>(null)
  const reduceMotion = Boolean(useReducedMotion())

  useEffect(() => {
    const element = viewer.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setActive(true)
      observer.disconnect()
    }, { rootMargin: '160px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const moveCamera = (action: ViewAction) => setView((previous) => ({ action, sequence: previous.sequence + 1 }))

  return (
    <section
      id="customizer"
      aria-labelledby="customizer-title"
      tabIndex={-1}
      className="bg-ink-soft px-4 py-24 text-paper mobile:section-gutter mobile:-scroll-mt-4"
    >
      <header className="mb-8 mobile:mb-10">
        <p className="mb-4 flex items-center gap-3 text-sm text-paper-muted"><span className="text-sun">04</span> Personalización</p>
        <h2 id="customizer-title" className="font-display text-[clamp(2.5rem,6vw,5rem)] leading-[.96] tracking-[-.065em]">Dale tu propio color.</h2>
      </header>
      <div className="grid grid-cols-[minmax(0,1fr)] overflow-hidden border border-line-dark lg:grid-cols-[minmax(0,1fr)_minmax(20.75rem,24rem)]">
        <div ref={viewer} className="relative min-h-[clamp(17.5rem,72vw,26rem)] overflow-hidden bg-[radial-gradient(ellipse_at_48%_42%,#465b66_0%,var(--color-ink-soft)_53%,var(--color-ink)_92%)]">
          <div className="absolute inset-0">
            {active && (
              <ViewerBoundary>
                <Suspense fallback={<p role="status" className="absolute inset-0 grid place-items-center">Abriendo el visor 3D</p>}>
                  <CarScene config={config} view={view} reduceMotion={reduceMotion} ready={ready} onReady={setReady} />
                </Suspense>
              </ViewerBoundary>
            )}
          </div>
          {ready && (
            <motion.div initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}
              role="group" aria-label="Cámara del automóvil" className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 px-3 py-3 mobile:px-5">
              <p className="text-xs text-paper-muted pointer-coarse:hidden">Arrastra para girar</p>
              <p className="hidden text-xs text-paper-muted pointer-coarse:block">Desliza de lado para girar</p>
              <div className="pointer-events-auto flex gap-1">
                {viewButtons.map(({ action, label, Icon }) => (
                  <button type="button" key={action} title={label} aria-label={label} onClick={() => moveCamera(action)}
                    className="grid size-11 place-items-center rounded-sm border border-line-dark bg-ink/90 hover:text-sun focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sun">
                    <Icon size={16} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>
        <CustomizerControls config={config} update={onChange} reset={() => onChange(original)}
          reduceMotion={reduceMotion} canStart={canStart} onStart={onStart} />
      </div>
    </section>
  )
}
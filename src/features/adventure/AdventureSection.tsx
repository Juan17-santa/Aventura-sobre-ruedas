import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { motion } from 'motion/react'
import type { AdventureRun, useAdventure } from './useAdventure'

type Props = {
  run: AdventureRun
  dispatch: ReturnType<typeof useAdventure>['dispatch']
  onNew: () => void
}

type SceneModule = typeof import('./AdventureScene')
const motionQuery = '(prefers-reduced-motion: reduce)'
const getReducedMotion = () => window.matchMedia(motionQuery).matches

function subscribeToMotion(callback: () => void) {
  const preference = window.matchMedia(motionQuery)
  preference.addEventListener('change', callback)
  return () => preference.removeEventListener('change', callback)
}

function Celebration({ reduced }: { reduced: boolean }) {
  const colors = ['#f1c75b', '#dd785d', '#e8e7df', '#79a9a6', '#a995af']
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: reduced ? 16 : 68 }, (_, index) => {
        const spread = ((index * 37) % 101) / 100
        const left = index % 5 === 0 ? spread * 100 : index % 2 === 0 ? spread * 34 : 66 + spread * 34
        const width = 3 + (index * 7) % 6
        return (
          <motion.span key={index} className="absolute"
            style={{
              left: `${left}%`, top: reduced ? `${6 + (index * 13) % 21}%` : '-5%',
              width, height: width * (index % 3 === 0 ? 1 : 1.65),
              backgroundColor: colors[index % colors.length], borderRadius: index % 3 === 0 ? '50%' : 1,
            }}
            initial={reduced ? false : { y: 0, opacity: 1, rotate: 0 }}
            animate={reduced ? { rotate: index * 23, opacity: 1 } : {
              y: `${31 + index % 17}vmax`, x: [0, (index % 9 - 4) * 7, (index % 11 - 5) * 13],
              rotate: (index % 2 ? -1 : 1) * (200 + index % 6 * 74), opacity: [0, 1, 0.85, 0],
            }}
            transition={reduced ? { duration: 0 } : { duration: 2.5 + index % 5 * 0.18, delay: index % 9 * 0.071, ease: 'easeIn' }} />
        )
      })}
    </div>
  )
}

type SceneSlotProps = {
  run: Exclude<AdventureRun, { status: 'idle' }>
  dispatch: Props['dispatch']
  reduced: boolean
  visible: boolean
  onFinish: () => void
}

function SceneSlot({ run, dispatch, reduced, visible, onFinish }: SceneSlotProps) {
  const [module, setModule] = useState<SceneModule>()
  const [loaded, setLoaded] = useState(false)
  const { attempt } = run
  const onError = useCallback(() => dispatch({ type: 'fail', attempt }), [attempt, dispatch])
  const onReady = useCallback(() => {
    setLoaded(true)
    dispatch({ type: reduced ? 'finish' : 'ready', attempt })
  }, [attempt, dispatch, reduced])

  useEffect(() => {
    let mounted = true
    import('./AdventureScene').then((scene) => {
      if (mounted) setModule(scene)
    }, () => {
      if (mounted) onError()
    })
    return () => { mounted = false }
  }, [onError])

  const Scene = module?.default
  return (
    <>
      <div className="absolute inset-0" aria-hidden="true">
        {Scene && (
          <Scene config={run.config} playing={visible && run.status === 'playing' && !reduced}
            completed={run.status === 'completed' || reduced} linger={visible && run.status === 'completed' && !reduced}
            onReady={onReady} onFinish={onFinish} onError={onError} />
        )}
      </div>
      {!loaded && <p className="absolute inset-0 grid place-items-center bg-ink-soft p-4 text-center text-sm">Preparando el viaje…</p>}
      {loaded && run.status === 'completed' && <Celebration reduced={reduced} />}
    </>
  )
}
function IdlePoster() {
  return (
    <img className="absolute inset-0 size-full object-cover" loading="lazy" decoding="async"
      src={`${import.meta.env.BASE_URL}images/viajero-valle.webp`} width={1280} height={800}
      alt="Una carretera serpentea entre bosques y montañas bajo la luz del atardecer." />
  )
}

const messages = {
  idle: 'Personaliza el Viajero y sigue la carretera entre montañas. Al final del valle te espera un mirador.',
  loading: 'Estamos preparando tu Viajero para salir hacia el valle.',
  playing: 'El Viajero sigue la carretera de montaña al atardecer.',
  completed: 'El Viajero descansa en el mirador, frente a la cascada del valle.',
  error: 'La escena 3D no pudo abrirse. Puedes reintentar con el mismo Viajero.',
}

const actionStyle = 'inline-flex min-h-12 items-center justify-center border px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sun'

export function AdventureSection({ run, dispatch, onNew }: Props) {
  const reduced = useSyncExternalStore(subscribeToMotion, getReducedMotion, () => false)
  const [visible, setVisible] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const skip = useRef<HTMLButtonElement>(null)
  const { status } = run
  const attempt = status === 'idle' ? -1 : run.attempt

  useEffect(() => {
    const element = stage.current
    if (!element) return
    let onScreen = false
    const syncVisibility = () => setVisible(onScreen && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      syncVisibility()
    })
    observer.observe(element)
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [])

  const finish = useCallback(() => {
    if (document.activeElement === skip.current) title.current?.focus({ preventScroll: true })
    dispatch({ type: 'finish', attempt })
  }, [attempt, dispatch])

  return (
    <section id="adventure" aria-labelledby="adventure-title" tabIndex={-1}
      className="bg-ink-deep px-4 py-24 text-paper mobile:section-gutter">
      <div className="mx-auto grid max-w-352 gap-6 tablet:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] tablet:items-start tablet:gap-10">
        <div className="tablet:pt-5">
          <h2 ref={title} id="adventure-title" tabIndex={-1}
            className="font-display text-[clamp(2.35rem,6vw,4.8rem)] leading-[.96] tracking-[-.065em]">
            La aventura del Viajero
          </h2>
          <div role="status" className="mt-5 max-w-sm text-sm leading-relaxed text-paper-muted">
            {status === 'completed' && <h3 className="mb-2 font-display text-2xl font-bold text-sun">¡Llegamos a nuestro destino!</h3>}
            <p className="text-lg">{messages[status]}</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {status === 'idle' && (
              <a className={`${actionStyle} border-paper/40 hover:bg-paper/10`} href="#customizer">Ir a personalización</a>
            )}
            {(status === 'loading' || status === 'playing') && !reduced && (
              <button ref={skip} type="button" className={`${actionStyle} border-paper/40 hover:bg-paper/10`} onClick={finish}>
                Omitir cinemática
              </button>
            )}
            {status === 'error' && (
              <button type="button" className={`${actionStyle} border-paper/40 hover:bg-paper/10`} onClick={() => {
                title.current?.focus({ preventScroll: true })
                dispatch({ type: 'retry' })
              }}>
                Reintentar
              </button>
            )}
            {(status === 'completed' || status === 'error') && (
              <button type="button" data-section-navigation className={`${actionStyle} border-sun bg-sun text-ink hover:bg-paper`} onClick={onNew}>
                Comenzar una nueva aventura
              </button>
            )}
          </div>
        </div>
        <div ref={stage} className="relative aspect-5/4 overflow-hidden border border-paper/20 bg-ink-soft mobile:aspect-16/10">
          {run.status === 'idle' && <IdlePoster />}
          {run.status === 'error' && <p className="absolute inset-0 grid place-items-center p-5 text-center text-sm">Vista 3D no disponible</p>}
          {run.status !== 'idle' && run.status !== 'error' && (
            <SceneSlot key={run.attempt} run={run} dispatch={dispatch} reduced={reduced} visible={visible} onFinish={finish} />
          )}
        </div>
      </div>
    </section>
  )
}
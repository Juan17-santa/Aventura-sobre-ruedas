import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'
import { useReducedMotion, useScroll } from 'motion/react'
import { NarrativeChapter } from './NarrativeChapter'
import { chapters, finalHoldSeconds } from './chapters'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const secondsPerScrollScreen = 4
const totalDurationSeconds = chapters.reduce((total, chapter) => total + chapter.durationSeconds, 0)
const scrollScreens = (totalDurationSeconds + finalHoldSeconds) / secondsPerScrollScreen

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia?.(reducedMotionQuery)
  preference?.addEventListener('change', onChange)
  return () => preference?.removeEventListener('change', onChange)
}

function readMotionPreference() {
  return window.matchMedia?.(reducedMotionQuery).matches ?? null
}

export function NarrativeSection() {
  const track = useRef<HTMLDivElement>(null)
  const timeline = useRef<HTMLDivElement>(null)
  const [shouldLoad, setShouldLoad] = useState(() => typeof IntersectionObserver === 'undefined')
  const motionPreference = useReducedMotion()
  const livePreference = useSyncExternalStore(subscribeToMotionPreference, readMotionPreference)
  const reducedMotion = livePreference ?? motionPreference ?? false
  const { scrollYProgress } = useScroll({
    target: timeline,
    offset: ['start start', 'end start'],
    trackContentSize: true,
  })

  useEffect(() => {
    const target = track.current
    if (!target || shouldLoad || reducedMotion) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoad(true)
        observer.disconnect()
      }
    }, { rootMargin: `${window.innerHeight}px 0px` })
    observer.observe(target)
    return () => observer.disconnect()
  }, [reducedMotion, shouldLoad])

  return (
    <section id="narrative" aria-labelledby="narrative-title" tabIndex={-1}>
      <h2 id="narrative-title" className="sr-only">Todo viaje empieza con una idea.</h2>
      <div
        ref={track}
        style={{ '--narrative-screens': scrollScreens } as CSSProperties}
        className={reducedMotion
          ? 'bg-ink-soft'
          : 'relative bg-ink [--narrative-screen:100vh] [--narrative-scene:100vh] supports-[height:100svh]:[--narrative-screen:100svh] supports-[height:100dvh]:[--narrative-scene:100dvh] [--narrative-travel:calc(var(--narrative-screens)*var(--narrative-screen))] h-[calc(var(--narrative-scene)+var(--narrative-travel))]'}
      >
        <div ref={timeline} aria-hidden="true" className={reducedMotion ? 'hidden' : 'pointer-events-none absolute inset-x-0 top-0 h-(--narrative-travel)'} />
        <NarrativeChapter
          chapters={chapters}
          progress={scrollYProgress}
          reducedMotion={reducedMotion}
          shouldLoad={shouldLoad}
        />
      </div>
    </section>
  )
}
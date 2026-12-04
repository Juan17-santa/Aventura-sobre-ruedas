import { useEffect } from 'react'
import Lenis from 'lenis'
import { cancelFrame, frame } from 'motion/react'
import type { FrameData } from 'motion/react'

const desktopWheel = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function useSmoothScroll() {
  useEffect(() => {
    const preference = window.matchMedia(desktopWheel)
    let dispose: (() => void) | undefined

    function enable() {
      let pending = false
      let direction = 0
      const lenis = new Lenis({
        autoRaf: false,
        smoothWheel: true,
        syncTouch: false,
        lerp: 0.23,
        virtualScroll({ event, deltaX, deltaY }) {
          if (!(event instanceof WheelEvent) || !event.cancelable || event.defaultPrevented ||
              event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(deltaX) >= Math.abs(deltaY) ||
              document.querySelector('dialog[open]') ||
              (event.target instanceof Element && event.target.closest('[data-lenis-prevent]'))) return false

          const nextDirection = Math.sign(deltaY)
          if (pending && direction !== nextDirection) lenis.reset()
          direction = nextDirection

          if (!pending) {
            lenis.raf(performance.now())
            pending = true
            frame.update(advance)
          }
          return true
        },
      })

      function advance({ timestamp }: FrameData) {
        lenis.raf(timestamp)
        if (lenis.isScrolling === 'smooth') frame.update(advance)
        else pending = false
      }

      function releaseNativeNavigation(event: MouseEvent) {
        if (event.target instanceof Element && event.target.closest('a[href^="#"], button[aria-haspopup="dialog"], [data-section-navigation]')) {
          lenis.reset()
        }
      }

      document.addEventListener('click', releaseNativeNavigation, { capture: true })
      return () => {
        document.removeEventListener('click', releaseNativeNavigation, { capture: true })
        cancelFrame(advance)
        lenis.destroy()
      }
    }

    function syncPreference() {
      dispose?.()
      dispose = preference.matches ? enable() : undefined
    }

    syncPreference()
    preference.addEventListener('change', syncPreference)
    return () => {
      preference.removeEventListener('change', syncPreference)
      dispose?.()
    }
  }, [])
}
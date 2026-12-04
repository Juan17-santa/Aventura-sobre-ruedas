import { useReducer } from 'react'
import type { Customization } from '../customizer/configuration'

type ActiveRun = {
  status: 'loading' | 'playing' | 'completed' | 'error'
  config: Customization
  attempt: number
}

export type AdventureRun = { status: 'idle' } | ActiveRun

type Action =
  | { type: 'start'; config: Customization }
  | { type: 'ready' | 'finish' | 'fail'; attempt: number }
  | { type: 'retry' | 'reset' }

function reducer(run: AdventureRun, action: Action): AdventureRun {
  if (action.type === 'reset') return { status: 'idle' }
  if (action.type === 'start') {
    return run.status === 'idle'
      ? { status: 'loading', config: action.config, attempt: 0 }
      : run
  }
  if (run.status === 'idle') return run
  if (action.type === 'retry') {
    return run.status === 'error'
      ? { ...run, status: 'loading', attempt: run.attempt + 1 }
      : run
  }
  if (!('attempt' in action) || run.attempt !== action.attempt) return run
  if (action.type === 'ready' && run.status === 'loading') return { ...run, status: 'playing' }
  if (action.type === 'finish' && (run.status === 'loading' || run.status === 'playing')) {
    return { ...run, status: 'completed' }
  }
  if (action.type === 'fail' && run.status !== 'error') return { ...run, status: 'error' }
  return run
}

function goTo(id: string) {
  const section = document.getElementById(id)
  section?.focus({ preventScroll: true })
  section?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'start',
  })
}

export function useAdventure() {
  const [run, dispatch] = useReducer(reducer, { status: 'idle' })

  return {
    run,
    dispatch,
    start(config: Customization) {
      if (run.status !== 'idle') return
      dispatch({ type: 'start', config: { ...config } })
      goTo('adventure')
    },
    reset() {
      dispatch({ type: 'reset' })
      goTo('customizer')
    },
  }
}
import { useId } from 'react'
import { RotateCcw } from 'lucide-react'
import { motion } from 'motion/react'
import { finishes, original, paints, wheels } from './configuration'
import type { Customization } from './configuration'

type Option<T> = { label: string; color?: string; value: T }

function ChoiceGroup<T extends string | null>({ label, options, value, onChange, reduceMotion }: {
  label: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
  reduceMotion: boolean
}) {
  const name = useId()
  const swatches = options.some((option) => option.color)
  return (
    <fieldset className="min-w-0 border-0 p-0">
      <legend className="mb-2 w-full text-sm font-bold">
        <span className="flex flex-wrap justify-between gap-x-3">
          {label}
          {swatches && <span aria-hidden="true" className="font-normal text-paper-muted">{options.find((option) => option.value === value)?.label ?? 'Original'}</span>}
        </span>
      </legend>
      <div className={swatches ? `flex flex-wrap gap-1 ${options.length > 3 ? 'max-[23.4375rem]:grid max-[23.4375rem]:grid-cols-3 max-[23.4375rem]:justify-items-center' : ''}` : 'flex flex-wrap gap-2'}>
        {options.map((option) => (
          <motion.label key={option.label} title={option.label} whileTap={reduceMotion ? undefined : { scale: 0.93 }} className="relative cursor-pointer">
            <input type="radio" className="peer sr-only" name={name} checked={value === option.value} onChange={() => onChange(option.value)} />
            {option.color ? (
              <span className="grid size-11 place-items-center rounded-full border border-transparent peer-checked:border-sun peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-paper">
                <span className="size-8 rounded-full border border-paper/30 bg-(--swatch)" style={{ '--swatch': option.color } as React.CSSProperties} />
                <span className="sr-only">{option.label}</span>
              </span>
            ) : (
              <span className="grid min-h-11 place-items-center rounded-sm border border-line-dark px-3 text-xs peer-checked:border-sun peer-checked:text-sun peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-paper">{option.label}</span>
            )}
          </motion.label>
        ))}
      </div>
    </fieldset>
  )
}

const paintOptions = paints.map((option) => ({ ...option, value: option.color }))
const wheelOptions = wheels.map((option) => ({ ...option, value: option.color }))
const finishOptions = (Object.keys(finishes) as (keyof typeof finishes)[]).map((finish) => ({ label: finish, value: finish }))

export function CustomizerControls({ config, update, reset, reduceMotion, canStart, onStart }: {
  config: Customization
  update: (config: Customization) => void
  reset: () => void
  reduceMotion: boolean
  canStart: boolean
  onStart: () => void
}) {
  const tintId = useId()
  const changed = config !== original
  return (
    <div className="flex min-w-0 flex-col gap-5 bg-ink px-4 py-6 mobile:px-7 tablet:py-8">
      <h3 className="font-display text-2xl font-semibold tracking-tight">Personaliza tu deportivo</h3>
      <ChoiceGroup label="Carrocería" options={paintOptions} value={config.paint} onChange={(paint) => update({ ...config, paint })} reduceMotion={reduceMotion} />
      <ChoiceGroup label="Acabado" options={finishOptions} value={config.finish} onChange={(finish) => update({ ...config, finish })} reduceMotion={reduceMotion} />
      <ChoiceGroup label="Rines" options={wheelOptions} value={config.wheels} onChange={(wheels) => update({ ...config, wheels })} reduceMotion={reduceMotion} />
      <div>
        <div className="flex justify-between gap-3 text-sm">
          <label htmlFor={tintId} className="font-bold">Tintado de cristales</label>
          <span aria-hidden="true" className="text-paper-muted tabular-nums">{config.tint} %</span>
        </div>
        <input className="h-11 w-full cursor-pointer accent-sun focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper" id={tintId}
          type="range" min={0} max={100} step={5} value={config.tint} aria-valuetext={config.tint === 0 ? 'Original' : `${config.tint} por ciento`}
          onChange={(event) => update({ ...config, tint: event.currentTarget.valueAsNumber })} />
      </div>
      <motion.button type="button" disabled={!changed} onClick={reset} whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        className="flex min-h-11 items-center gap-2 self-start border-t border-line-dark pt-2 text-sm text-paper hover:text-sun focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sun disabled:opacity-50">
        <RotateCcw size={16} aria-hidden="true" /> Restaurar original
      </motion.button>
      <button type="button" data-section-navigation disabled={!canStart} onClick={onStart}
        className="min-h-12 bg-sun px-4 py-3 text-sm font-bold text-ink hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sun disabled:opacity-50">
        Comenzar mi aventura
      </button>
    </div>
  )
}
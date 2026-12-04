import { useId } from 'react'
import type { KeyboardEvent, ReactNode, RefObject } from 'react'
import { X } from 'lucide-react'

type ModalProps = {
  dialogRef: RefObject<HTMLDialogElement | null>
  title: string
  description: string
  children: ReactNode
}

export function Modal({ dialogRef, title, description, children }: ModalProps) {
  const titleId = useId()
  const descriptionId = useId()

  function wrapFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
      'button:enabled, a[href], input:enabled, select:enabled, textarea:enabled, [tabindex]:not([tabindex="-1"])',
    )).filter((control) => control.tabIndex >= 0 && control.getClientRects().length > 0)
    const first = controls[0]
    const last = controls.at(-1)
    if (!first || !last || document.activeElement !== (event.shiftKey ? first : last)) return
    event.preventDefault()
    const next = event.shiftKey ? last : first
    next.focus()
  }

  return (
    <dialog
      data-lenis-prevent
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onKeyDown={wrapFocus}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(29rem,calc(100%-2rem))] overflow-y-auto overscroll-contain border border-line-dark bg-ink text-paper shadow-2xl backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-ink/80 backdrop:backdrop-blur-sm"
    >
      <div className="relative grid justify-items-start gap-5 p-5 mobile:p-8">
        <button type="button" aria-label="Cerrar diálogo" onClick={() => dialogRef.current?.close()} className="absolute top-2 right-2 grid size-11 place-items-center rounded-sm text-paper hover:bg-paper/10 hover:text-sun">
          <X size={19} aria-hidden="true" />
        </button>
        <div className="pr-8">
          <h2 id={titleId} className="mt-2 font-display text-[clamp(1.8rem,7vw,3rem)] leading-none tracking-tighter-[-.05em] text-balance">{title}</h2>
          <p id={descriptionId} className="mt-3 max-w-[36ch] text-sm leading-relaxed text-paper-muted">{description}</p>
        </div>
        {children}
      </div>
    </dialog>
  )
}
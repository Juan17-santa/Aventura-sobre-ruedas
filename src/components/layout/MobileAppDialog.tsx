import type { RefObject } from 'react'
import { Download, Smartphone } from 'lucide-react'
import { mobileApp } from '../../app/mobileApp'
import { Modal } from '../ui/Modal'

export function MobileAppDialog({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  const { qrImageSrc, apkDownloadUrl } = mobileApp
  const downloadStyle = 'inline-flex min-h-11 items-center justify-center gap-2 border px-4 text-sm font-bold'

  return (
    <Modal dialogRef={dialogRef} title="La aventura continúa en tu bolsillo" description="Explora el mundo de Aventura sobre ruedas en una futura aplicación para Android.">
      <div className="grid aspect-square w-40 max-w-full place-items-center justify-self-center border border-line-dark bg-ink-soft p-3">
        {qrImageSrc ? (
          <img src={qrImageSrc} width={160} height={160} className="size-full object-contain" alt="Código QR para acceder a la aplicación móvil" />
        ) : (
          <span className="grid justify-items-center gap-2 text-center text-xs text-paper-muted">
            <Smartphone size={24} className="text-sun" aria-hidden="true" />
            Espacio para el código QR
          </span>
        )}
      </div>
      <div className="grid w-full gap-3">
        {!apkDownloadUrl && <p className="text-center text-sm text-paper-muted">La aplicación estará disponible próximamente.</p>}
        {apkDownloadUrl ? (
          <a href={apkDownloadUrl} download className={`${downloadStyle} border-sun bg-sun text-ink hover:bg-paper`}><Download size={16} aria-hidden="true" /> Descargar APK</a>
        ) : (
          <button type="button" disabled className={`${downloadStyle} border-line-dark text-paper-muted opacity-65`}><Download size={16} aria-hidden="true" /> Descargar APK</button>
        )}
      </div>
    </Modal>
  )
}
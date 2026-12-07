import type { RefObject } from 'react'
import { Download } from 'lucide-react'
import { mobileApp } from '../../app/mobileApp'
import { Modal } from '../ui/Modal'

export function MobileAppDialog({
  dialogRef,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
}) {
  const { qrImageSrc, apkDownloadUrl } = mobileApp

  return (
    <Modal
      dialogRef={dialogRef}
      title="La aventura continúa en tu bolsillo"
      description="Personaliza tu Deportivo, esquiva obstáculos y supera tus propios récords en nuestra aplicación para Android."
    >
      <div className="grid aspect-square w-40 max-w-full place-items-center justify-self-center border border-line-dark bg-white p-3">
        <img
          src={qrImageSrc}
          width={160}
          height={160}
          className="size-full object-contain"
          alt="Código QR para descargar Aventuras sobre ruedas en Android"
        />
      </div>

      <div className="grid w-full gap-3">
        <p className="text-center text-sm text-paper-muted">
          Escanea el código QR con tu celular o descarga
          la aplicación directamente.
        </p>

        <a
          href={apkDownloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 border border-sun bg-sun px-4 text-sm font-bold text-ink transition-colors hover:bg-paper"
        >
          <Download size={16} aria-hidden="true" />
          Descargar APK
        </a>

        <p className="text-center text-xs text-paper-muted">
          Android · Versión 1.0.0 · Sin conexión a internet
        </p>
      </div>
    </Modal>
  )
}
export type NarrativeMoment = {
  title: string
  text: string
  opacityRange: readonly [fadeInStart: number, fullyVisible: number, fadeOutStart: number, fadeOutEnd: number]
}

export type NarrativeChapterData = {
  id: string
  label?: string
  videoPath: string
  durationSeconds: number
  moments: readonly NarrativeMoment[]
}

export const chapters: readonly NarrativeChapterData[] = [
  {
    id: 'garage-exit',
    videoPath: 'videos/narrative-01-garage-exit-scroll.mp4',
    durationSeconds: 7.93,
    moments: [
      {
        title: 'La llave',
        text: 'Con la puerta abierta, todo está listo para encender motores.',
        opacityRange: [0, 0, 0.19, 0.25],
      },
      {
        title: 'El inicio de la aventura',
        text: 'El rugido del motor anuncia el inicio de la aventura. Cada kilómetro, un recuerdo que se queda atrás.',
        opacityRange: [0.25, 0.31, 0.52, 0.58],
      },
      {
        title: 'El camino',
        text: 'El camino se dibuja en el horizonte. Cada curva, una nueva historia.',
        opacityRange: [0.58, 0.64, 1, 1],
      },
    ],
  },
  {
    id: 'discovery',
    videoPath: 'videos/narrative-02-discovery-scroll.mp4',
    durationSeconds: 7.93,
    moments: [
      {
        title: 'Un mundo por descubrir',
        text: 'Tras cada paisaje, cada horizonte, se esconde un mundo por descubrir. La aventura nos llama.',
        opacityRange: [0, 0, 0.19, 0.25],
      },
      {
        title: 'Tierra nueva',
        text: 'Cada curva revela huellas de una aventura aún por contar.',
        opacityRange: [0.40, 0.41, 0.52, 0.58],
      },
    ],
  },
  {
    id: 'horizon',
    label: '——— El horizonte ———',
    videoPath: 'videos/narrative-03-horizon-scroll.mp4',
    durationSeconds: 7.93,
    moments: [
      {
        title: 'El destino nos espera',
        text: 'El horizonte se abre ante nosotros, prometiendo nuevas aventuras y recuerdos por crear.',
        opacityRange: [0.62, 0.73, 1, 1],
      },
    ],
  },
]

export const finalHoldSeconds = 0.85
export const narrativeFrameRate = 24
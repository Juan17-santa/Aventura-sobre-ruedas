import { useState } from 'react'
import { SectionFrame } from '../../components/layout/SectionFrame'
import { CollectionShowcase } from './CollectionShowcase'
import { CollectionDetails } from './CollectionDetails'
import { CollectionSelector } from './CollectionSelector'
import { cars } from './cars'

export function CollectionSection() {
  const [selectedId, setSelectedId] = useState(cars[0].id)

  const selectedCar =
    cars.find((car) => car.id === selectedId) ?? cars[0]

  return (
    <SectionFrame
      id="collection"
      number="03"
      eyebrow="Piezas de colección"
      title="Cada auto guarda una ruta."
      description="Tres compañeros de viaje, cada uno con su propia historia y personalidad. Descubre sus características y elige tu favorito."
      tone="deep"
    >
      <div className="overflow-hidden rounded-md border border-line-dark bg-ink">

        <div className="grid grid-cols-1 tablet:grid-cols-[1.2fr_1fr]">

          <CollectionShowcase car={selectedCar} />

          <div className="border-t border-line-dark tablet:border-l tablet:border-t-0">
            <CollectionDetails car={selectedCar} />
          </div>

        </div>

        <CollectionSelector
          cars={cars}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </div>
    </SectionFrame>
  )
}
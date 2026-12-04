import { motion, useReducedMotion } from 'motion/react'
import type { CollectionCar } from './cars'

type CollectionSelectorProps = {
    cars: CollectionCar[]
    selectedId: string
    onSelect: (id: string) => void
}

export function CollectionSelector({
    cars,
    selectedId,
    onSelect,
}: CollectionSelectorProps) {
    const reducedMotion = useReducedMotion()

    return (
        <div
            className="grid grid-cols-3 gap-2 border-t border-line-dark p-3 mobile:gap-4 mobile:p-5"
            role="group"
            aria-label="Seleccionar vehículo"
        >
            {cars.map((car) => {
                const isSelected = car.id === selectedId

                return (
                    <motion.button
                        key={car.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelect(car.id)}
                        initial={false}
                        animate={{
                            backgroundColor: isSelected
                                ? `${car.accent}20`
                                : car.accent,
                            color: isSelected ? car.accent : '#111c23',
                        }}
                        whileHover={
                            reducedMotion
                                ? undefined
                                : {
                                    backgroundColor: `${car.accent}35`,
                                    color: car.accent,
                                }
                        }
                        whileTap={
                            reducedMotion ? undefined : { scale: 0.97 }
                        }
                        transition={{
                            duration: reducedMotion ? 0 : 0.25,
                        }}
                        style={{ borderColor: car.accent }}
                        className="relative flex min-h-14 min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded-sm border px-2 py-3 text-center font-display text-[.72rem] font-bold mobile:min-h-16 mobile:text-base"
                    >
                        {car.name}

                        {isSelected && (
                            <motion.span
                                layoutId={
                                    reducedMotion
                                        ? undefined
                                        : 'collection-active-indicator'
                                }
                                className="absolute inset-x-0 bottom-0 h-0.75"
                                style={{ backgroundColor: car.accent }}
                            />
                        )}
                    </motion.button>
                )
            })}
        </div>
    )
}
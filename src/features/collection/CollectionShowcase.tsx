import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { CollectionCar } from './cars'

type CollectionShowcaseProps = {
    car: CollectionCar
}

export function CollectionShowcase({ car }: CollectionShowcaseProps) {
    const reducedMotion = useReducedMotion()

    return (
        <div className="relative isolate flex min-h-64 min-w-0 items-center justify-center overflow-hidden bg-ink mobile:min-h-92 tablet:min-h-120">

            <motion.div
                className="pointer-events-none absolute inset-0 -z-10"
                animate={{
                    background: `radial-gradient(
            ellipse at 50% 65%,
            ${car.accent}30 0%,
            transparent 70%
          )`,
                }}
                transition={{ duration: reducedMotion ? 0 : 0.6 }}
            />

            <div
                className="pointer-events-none absolute inset-0 -z-10 opacity-[.05]"
                style={{
                    backgroundImage: `
            linear-gradient(#fff 1px, transparent 1px),
            linear-gradient(90deg, #fff 1px, transparent 1px)
          `,
                    backgroundSize: '40px 40px',
                }}
                aria-hidden="true"
            />

            <AnimatePresence mode="wait">
                <motion.span
                    key={`number-${car.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.06 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.25 }}
                    className="pointer-events-none absolute font-display text-[clamp(9rem,23vw,20rem)] font-bold leading-none"
                    aria-hidden="true"
                >
                    {car.number}
                </motion.span>
            </AnimatePresence>

            <div className="absolute left-4 top-4 z-10 mobile:left-6 mobile:top-6">
                <p
                    className="text-[.65rem] font-bold uppercase tracking-[.18em]"
                    style={{ color: car.accent }}
                >
                    Modelo {car.number}
                </p>
            </div>

            <div
                className="pointer-events-none absolute bottom-[17%] h-[12%] w-[72%] rounded-[50%] bg-black/70 blur-xl"
                aria-hidden="true"
            />

            <AnimatePresence mode="wait" initial={false}>
                <motion.img
                    key={car.id}
                    src={`${import.meta.env.BASE_URL}${car.image}`}
                    alt={`${car.name}, ${car.type} de color ${car.color}`}
                    initial={
                        reducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, x: 45, scale: 0.94 }
                    }
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={
                        reducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, x: -45, scale: 0.94 }
                    }
                    transition={{
                        duration: reducedMotion ? 0 : 0.4,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative z-10 h-52 w-full select-none object-contain px-5 drop-shadow-2xl mobile:h-76 tablet:h-100"
                    draggable={false}
                    decoding="async"
                />
            </AnimatePresence>

            <span className="absolute bottom-4 right-4 text-[.55rem] uppercase tracking-[.16em] text-paper-muted mobile:bottom-6 mobile:right-6">
                Edición miniatura
            </span>
        </div>
    )
}
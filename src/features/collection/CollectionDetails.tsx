import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { CollectionCar } from './cars'

type CollectionDetailsProps = {
    car: CollectionCar
}

export function CollectionDetails({ car }: CollectionDetailsProps) {
    const reducedMotion = useReducedMotion()

    return (
        <div className="flex min-w-0 flex-col justify-center p-5 mobile:p-8 tablet:p-10">

            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={car.id}
                    initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reducedMotion ? 0 : -12 }}
                    transition={{ duration: reducedMotion ? 0 : 0.22 }}
                >
                    <p
                        className="mb-3 text-[.65rem] font-bold uppercase tracking-[.18em]"
                        style={{ color: car.accent }}
                    >
                        {car.type}
                    </p>

                    <h3 className="mb-4 font-display text-[clamp(2rem,4vw,3.6rem)] font-medium leading-none tracking-tighter">
                        {car.name}
                    </h3>

                    <p className="mb-6 min-h-18 max-w-md text-sm leading-relaxed text-paper-muted">
                        {car.description}
                    </p>
                </motion.div>
            </AnimatePresence>

            <div className="mb-7 flex items-center gap-3 border-b border-line-dark pb-5">
                <motion.span
                    className="h-4 w-4 rounded-full border border-white/20"
                    animate={{ backgroundColor: car.accent }}
                    transition={{ duration: reducedMotion ? 0 : 0.35 }}
                />

                <span className="text-xs text-paper-muted">
                    {car.color}
                </span>
            </div>

            <div className="space-y-5">
                {car.stats.map((stat, index) => (
                    <div key={stat.label}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="text-xs text-paper-muted">
                                {stat.label}
                            </span>

                            <motion.span
                                key={`${car.id}-${stat.label}`}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: reducedMotion ? 0 : 0.3 }}
                                className="text-xs font-bold tabular-nums"
                                style={{ color: car.accent }}
                            >
                                {stat.value}%
                            </motion.span>
                        </div>

                        <div
                            role="meter"
                            aria-label={stat.label}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={stat.value}
                            className="h-1.5 overflow-hidden rounded-full bg-white/10"
                        >
                            <motion.div
                                initial={false}
                                animate={{
                                    width: `${stat.value}%`,
                                    backgroundColor: car.accent,
                                }}
                                transition={{
                                    duration: reducedMotion ? 0 : 0.65,
                                    delay: reducedMotion ? 0 : index * 0.07,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="h-full rounded-full"
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
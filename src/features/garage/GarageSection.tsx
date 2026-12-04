import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

const garageVideo = `${import.meta.env.BASE_URL}videos/garage-intro.mp4`
const garagePoster = `${import.meta.env.BASE_URL}images/garage-poster.webp`
const mediaStyle = 'absolute inset-x-0 top-10 h-(--garage-frame) w-full object-cover object-[68%_center] mobile:inset-0 mobile:size-full mobile:object-[62%_center] mobile:max-lg:portrait:h-[72svh] lg:object-center'

export function GarageSection() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const loopCoverPending = useRef(false)
  const loopHasRestarted = useRef(false)
  const posterIsOpaque = useRef(false)
  const prefersReducedMotion = useReducedMotion()
  const [isPlaying, setIsPlaying] = useState(false)
  const [posterVisible, setPosterVisible] = useState(true)

  useEffect(() => {
    if (prefersReducedMotion) {
      videoRef.current?.pause()
    }
  }, [prefersReducedMotion])

  const togglePlayback = () => {
    const video = videoRef.current
    if (!video) return

    if (video.paused) {
      void video.play().catch(() => setIsPlaying(false))
    } else {
      video.pause()
    }
  }

  const handleTimeUpdate = (video: HTMLVideoElement) => {
    if (prefersReducedMotion || !video.duration) return

    if (!loopCoverPending.current && video.duration - video.currentTime <= 0.7) {
      loopCoverPending.current = true
      loopHasRestarted.current = false
      setPosterVisible(true)
      return
    }

    if (loopCoverPending.current && video.currentTime <= 0.3) {
      loopHasRestarted.current = true
      if (posterIsOpaque.current) {
        loopCoverPending.current = false
        loopHasRestarted.current = false
        setPosterVisible(false)
      }
    }
  }

  const handlePosterAnimationComplete = () => {
    posterIsOpaque.current = posterVisible
    if (posterVisible && loopCoverPending.current && loopHasRestarted.current) {
      loopCoverPending.current = false
      loopHasRestarted.current = false
      setPosterVisible(false)
    }
  }

  const entrance = prefersReducedMotion
    ? { initial: false as const, transition: { duration: 0 } }
    : { initial: { opacity: 0, y: 24 }, transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] as const } }

  return (
    <section
      className="relative isolate flex min-h-svh items-end overflow-hidden bg-ink px-4 pb-18 pt-(--garage-frame) text-paper [--garage-frame:clamp(14rem,max(66vw,47svh),34rem)] mobile:items-center mobile:px-[clamp(1.5rem,8vw,8rem)] mobile:pb-24 mobile:pt-28 lg:py-32"
      id="garage"
      aria-labelledby="garage-title"
      tabIndex={-1}
    >
      <img
        className={mediaStyle}
        src={garagePoster}
        width={1280}
        height={720}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
      />
      <video
        ref={videoRef}
        className={mediaStyle}
        width={1280}
        height={720}
        poster={garagePoster}
        preload="metadata"
        autoPlay={!prefersReducedMotion}
        loop={!prefersReducedMotion}
        muted
        playsInline
        aria-hidden="true"
        role="none"
        onPlay={() => {
          setIsPlaying(true)
          if (!loopCoverPending.current) setPosterVisible(false)
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false)
          setPosterVisible(true)
          loopCoverPending.current = false
          loopHasRestarted.current = false
        }}
        onTimeUpdate={(event) => handleTimeUpdate(event.currentTarget)}
      >
        <source src={garageVideo} type="video/mp4" />
      </video>
      <motion.img
        className={`pointer-events-none ${mediaStyle}`}
        src={garagePoster}
        width={1280}
        height={720}
        alt=""
        aria-hidden="true"
        initial={false}
        animate={{ opacity: posterVisible ? 1 : 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: 'easeInOut' }}
        onAnimationComplete={handlePosterAnimationComplete}
        fetchPriority="high"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-10 h-(--garage-frame) bg-linear-to-t from-ink via-ink/20 via-24% to-ink/30 mobile:inset-0 mobile:size-full mobile:bg-[linear-gradient(90deg,rgba(17,28,35,.92)_0%,rgba(17,28,35,.72)_38%,rgba(17,28,35,.12)_100%)]"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-[72svh] bg-linear-to-t from-ink via-transparent via-28% to-transparent mobile:max-lg:portrait:block" aria-hidden="true" />

      <motion.div
        className="relative z-2 mt-auto max-w-xl mobile:mt-0"
        initial={entrance.initial}
        animate={{ opacity: 1, y: 0 }}
        transition={entrance.transition}
      >
        <p className="mb-5 flex items-center gap-[.7rem] text-[.62rem] font-bold uppercase tracking-[.13em] text-[#e0e0d8]">
          <span className="text-sun">01</span>El taller está abierto
        </p>
        <h1
          id="garage-title"
          className="mb-4 font-display text-[clamp(2rem,9.6vw,3.8rem)] font-medium leading-[.96] tracking-[-.065em] mobile:mb-5 mobile:text-[clamp(3rem,7vw,5rem)] tablet:text-[clamp(3.2rem,6.4vw,6.4rem)]"
        >
          Pequeños autos.<br />Grandes historias.
        </h1>
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.7, delay: prefersReducedMotion ? 0 : 0.22 }}
        >
          <p className="mb-5 max-w-108 text-[.86rem] leading-relaxed text-[#e0e4e1] mobile:mb-7 mobile:text-[.94rem]">
            Al fondo del garaje, entre herramientas y mapas, espera una aventura hecha a otra escala.
          </p>
          <a
            className="inline-flex min-h-[3.1rem] items-center justify-between gap-8 bg-sun px-[1.1rem] py-[.8rem] text-[.7rem] font-bold text-ink no-underline transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#ffda73]"
            href="#narrative"
          >
            Encender motores <span className="text-base" aria-hidden="true">↗</span>
          </a>
          <p className="mb-0 mt-5 text-[.69rem] text-[#e0e4e1] mobile:mt-8">
            <span className="mr-[.4rem] text-sun" aria-hidden="true">✳</span>Construido a mano. Listo para rodar.
          </p>
        </motion.div>
      </motion.div>

      <button
        className="absolute right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-3 inline-flex size-11 items-center justify-center rounded-full border border-paper/35 bg-ink/60 text-paper shadow-sm backdrop-blur-sm transition-colors hover:bg-ink/85 mobile:bottom-7 mobile:right-7"
        type="button"
        onClick={togglePlayback}
        aria-label={isPlaying ? 'Pausar video del garaje' : 'Reproducir video del garaje'}
      >
        {isPlaying ? <Pause aria-hidden="true" size={15} /> : <Play aria-hidden="true" size={15} />}
      </button>
    </section>
  )
}
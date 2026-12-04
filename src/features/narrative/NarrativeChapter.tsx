import { useRef, useState } from 'react'
import { motion, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import type { NarrativeChapterData, NarrativeMoment } from './chapters'
import { finalHoldSeconds } from './chapters'
import { useScrollVideo } from './useScrollVideo'

const titleStyle = 'font-display text-[clamp(1.75rem,min(6vw,10svh),4.5rem)] leading-none tracking-[-.055em] text-balance'
const textStyle = 'mt-3 max-w-[36ch] text-base leading-snug text-paper-muted mobile:text-lg'

type ChapterRange = { start: number; end: number }

function MomentText({ moment, label }: { moment: NarrativeMoment; label?: string }) {
  return (
    <>
      {label && <p className="mb-3 text-xs font-bold tracking-wide text-sun">{label}</p>}
      <h3 className={titleStyle}>{moment.title}</h3>
      <p className={textStyle}>{moment.text}</p>
    </>
  )
}

function ScrollMoment({ moment, progress, label }: { moment: NarrativeMoment; progress: MotionValue<number>; label?: string }) {
  const [start, visible, fade, end] = moment.opacityRange
  const opacity = useTransform(() => {
    const position = progress.get()
    if (position < start || position > end) return 0
    if (position < visible) return (position - start) / (visible - start)
    if (position > fade) return (end - position) / (end - fade)
    return 1
  })

  return (
    <motion.div style={{ opacity }} className={`col-start-1 row-start-1 self-end ${label ? 'max-w-124' : ''}`}>
      <MomentText moment={moment} label={label} />
    </motion.div>
  )
}

function ChapterOverlay({
  chapter,
  progress,
  range,
  isActive,
}: {
  chapter: NarrativeChapterData
  progress: MotionValue<number>
  range: ChapterRange
  isActive: boolean
}) {
  const chapterProgress = useTransform(() => {
    const globalPosition = progress.get()
    return Math.min(1, Math.max(0, (globalPosition - range.start) / (range.end - range.start)))
  })

  return (
    <motion.div
      aria-hidden="true"
      className="col-start-1 row-start-1 grid self-end"
      style={{ opacity: isActive ? 1 : 0 }}
    >
      {chapter.moments.map((moment) => (
        <ScrollMoment key={moment.title} moment={moment} progress={chapterProgress} label={chapter.label} />
      ))}
    </motion.div>
  )
}

export function NarrativeChapter({
  chapters,
  progress,
  reducedMotion,
  shouldLoad,
}: {
  chapters: readonly NarrativeChapterData[]
  progress: MotionValue<number>
  reducedMotion: boolean
  shouldLoad: boolean
}) {
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([])
  const [videoFailed, setVideoFailed] = useState(false)
  const staticReading = reducedMotion || videoFailed
  const totalDuration = chapters.reduce((total, chapter) => total + chapter.durationSeconds, 0)
  const timelineDuration = totalDuration + finalHoldSeconds
  const { activeChapterIndex, preparedChapterIndexes, presentedProgress } = useScrollVideo(videoRefs, progress, chapters, !staticReading && shouldLoad)
  const horizonIndex = chapters.findIndex((chapter) => chapter.id === 'horizon')
  const isHorizon = horizonIndex >= 0 && activeChapterIndex === horizonIndex
  const chapterRanges = chapters.map((chapter, index) => {
    const elapsedBeforeChapter = chapters
      .slice(0, index)
      .reduce((elapsed, previousChapter) => elapsed + previousChapter.durationSeconds, 0)
    return {
      start: elapsedBeforeChapter / timelineDuration,
      end: (elapsedBeforeChapter + chapter.durationSeconds) / timelineDuration,
    }
  })

  return (
    <>
      <ol
        role="list"
        className={staticReading
          ? 'grid gap-10 bg-ink-soft px-[clamp(1.25rem,8vw,8rem)] py-[clamp(3rem,9vw,8rem)] text-paper tablet:grid-cols-3'
          : 'sr-only'}
      >
        {chapters.flatMap((chapter) => chapter.moments.map((moment) => (
          <li key={`${chapter.id}-${moment.title}`}><MomentText moment={moment} label={chapter.label} /></li>
        )))}
      </ol>

      {!staticReading && (
        <div
          aria-hidden="true"
          className="sticky top-0 isolate flex h-(--narrative-scene) items-end overflow-hidden bg-ink text-paper"
        >
          <div className="absolute inset-0 max-lg:portrait:inset-y-auto max-lg:portrait:top-[52%] max-lg:portrait:aspect-3/2 max-lg:portrait:-translate-y-1/2">
          {chapters.map((chapter, index) => {
            const isPrepared = shouldLoad && preparedChapterIndexes.has(index)

            return (
              <video
                key={chapter.id}
                ref={(video) => { videoRefs.current[index] = video }}
                src={isPrepared ? `${import.meta.env.BASE_URL}${chapter.videoPath}` : undefined}
                className="pointer-events-none absolute inset-0 size-full object-cover object-center"
                style={{ opacity: activeChapterIndex === index ? 1 : 0 }}
                width={1280}
                height={720}
                preload={isPrepared ? 'auto' : 'none'}
                muted
                playsInline
                disablePictureInPicture
                disableRemotePlayback
                aria-hidden="true"
                onPlay={(event) => event.currentTarget.pause()}
                onError={() => setVideoFailed(true)}
              />
            )
          })}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-ink via-ink/80 via-30% to-transparent to-72% max-lg:portrait:hidden" />
          <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(to_bottom,var(--color-ink),transparent_12%,transparent_87%,var(--color-ink))] max-lg:portrait:block" />
          </div>
          <div className={`relative grid w-full pt-4 pb-[max(clamp(1.25rem,6svh,4rem),env(safe-area-inset-bottom))] pr-[max(clamp(1rem,8vw,8rem),env(safe-area-inset-right))] pl-[max(clamp(1rem,8vw,8rem),env(safe-area-inset-left))] ${isHorizon ? 'max-lg:portrait:absolute max-lg:portrait:inset-x-0 max-lg:portrait:top-0 max-lg:portrait:pt-[max(3rem,calc(12svh-max(0px,20vw-7rem)),env(safe-area-inset-top))]' : ''}`}>
            {chapters.map((chapter, index) => (
              <ChapterOverlay
                key={chapter.id}
                chapter={chapter}
                progress={presentedProgress}
                range={chapterRanges[index]}
                isActive={activeChapterIndex === index}
              />
            ))}
          </div>
        </div>
      )}
    </>
  )
}
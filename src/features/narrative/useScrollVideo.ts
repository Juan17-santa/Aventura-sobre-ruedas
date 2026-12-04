import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { cancelFrame, frame, useMotionValue, useMotionValueEvent } from 'motion/react'
import type { MotionValue } from 'motion/react'
import type { NarrativeChapterData } from './chapters'
import { finalHoldSeconds, narrativeFrameRate } from './chapters'

const seamLookaheadSeconds = 0.7
const mediaEvents = ['loadedmetadata', 'loadeddata', 'seeked'] as const

function seekFrame(video: HTMLVideoElement | null | undefined, elapsed: number) {
  if (!video || video.seeking || !Number.isFinite(video.duration) || video.duration <= 0) return false

  const end = Math.max(0, video.duration - 0.001)
  const target = elapsed === 0 ? 0 : Math.min((Math.floor(elapsed * narrativeFrameRate) + 0.5) / narrativeFrameRate, end)
  if (Math.abs(video.currentTime - target) > 0.002) {
    video.currentTime = target
    return false
  }
  return video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
}

export function useScrollVideo(
  videoRefs: RefObject<Array<HTMLVideoElement | null>>,
  progress: MotionValue<number>,
  chapters: readonly NarrativeChapterData[],
  enabled: boolean,
) {
  const scheduleRef = useRef<(() => void) | null>(null)
  const [activeChapterIndex, setActiveChapterIndex] = useState(0)
  const [preparedChapterIndexes, setPreparedChapterIndexes] = useState<ReadonlySet<number>>(() => new Set([0, 1]))
  const activeChapterRef = useRef(0)
  const presentedProgress = useMotionValue(0)
  useMotionValueEvent(progress, 'change', () => scheduleRef.current?.())

  useEffect(() => {
    const videos = videoRefs.current
    const starts: number[] = []
    let totalDuration = 0
    for (const chapter of chapters) {
      starts.push(totalDuration)
      totalDuration += chapter.durationSeconds
    }
    if (!enabled || videos.length === 0 || totalDuration <= 0) return

    const timelineDuration = totalDuration + finalHoldSeconds
    let requestedChapterIndex = -1

    function present(index: number) {
      const video = videos[index]
      if (!video || video.seeking || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return
      const duration = chapters[index].durationSeconds
      const local = video.currentTime >= video.duration - 0.002 ? duration : video.currentTime / video.duration * duration
      presentedProgress.set((starts[index] + local) / timelineDuration)
    }

    function syncFrame() {
      const elapsed = Math.min(totalDuration, Math.max(0, progress.get() * timelineDuration))
      const index = starts.findLastIndex((start) => start <= elapsed)
      const duration = chapters[index].durationSeconds
      const local = Math.min(duration, elapsed - starts[index])
      const video = videos[index]

      if (requestedChapterIndex !== index) {
        requestedChapterIndex = index
        setPreparedChapterIndexes((previous) => {
          const next = new Set(previous).add(index)
          if (index + 1 < chapters.length) next.add(index + 1)
          return next.size === previous.size ? previous : next
        })
      }

      const target = local >= duration - 0.001 ? Infinity : local / duration * (video?.duration ?? 0)
      const visible = activeChapterRef.current
      if (visible !== index) {
        const forward = index > visible
        const crossesSeam = Math.abs(index - visible) === 1 &&
          (forward ? local : duration - local) <= seamLookaheadSeconds
        const incoming = crossesSeam ? (forward ? 0 : Infinity) : target

        const incomingReady = seekFrame(video, incoming)
        if (crossesSeam) {
          present(visible)
          if (!seekFrame(videos[visible], forward ? Infinity : 0)) return
          present(visible)
        }
        if (!incomingReady) return

        activeChapterRef.current = index
        present(index)
        setActiveChapterIndex(index)
        schedule()
        return
      }

      present(index)
      seekFrame(video, target)

      if (duration - local <= seamLookaheadSeconds) seekFrame(videos[index + 1], 0)
      if (local <= seamLookaheadSeconds) seekFrame(videos[index - 1], Infinity)
    }

    function schedule() {
      frame.update(syncFrame)
    }

    scheduleRef.current = schedule
    videos.forEach((video) => {
      mediaEvents.forEach((event) => video?.addEventListener(event, schedule))
    })
    schedule()

    return () => {
      scheduleRef.current = null
      cancelFrame(syncFrame)
      videos.forEach((video) => {
        mediaEvents.forEach((event) => video?.removeEventListener(event, schedule))
      })
    }
  }, [chapters, enabled, presentedProgress, progress, videoRefs])

  return { activeChapterIndex, preparedChapterIndexes, presentedProgress }
}
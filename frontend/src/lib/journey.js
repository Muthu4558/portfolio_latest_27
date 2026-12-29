import { useEffect, useSyncExternalStore } from 'react'
import { reducedMotion } from './device'

// Connects the page to the 3D world.
// Every element with data-stop is one stop of the voyage. "at" says where we are:
// 0 is the first stop, 1 the second, 1.5 is halfway between stops 1 and 2.
export const journey = {
  at: 0,
  progress: 0,
  stop: 0,
  key: null, // the skill key under the pointer or finger
  delivery: 'idle', // the contact form: idle, sending, stored or failed
  world: 'loading', // the 3D scene: loading, ready or failed
  problem: '', // why the 3D scene failed
  letters: false, // true once the 3D name is standing in the sea
}

const listeners = new Set()
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const setJourney = (changes) => {
  if (Object.keys(changes).every((name) => journey[name] === changes[name])) return
  Object.assign(journey, changes)
  listeners.forEach((listener) => listener())
}

export const useJourneyValue = (name) => useSyncExternalStore(subscribe, () => journey[name])

const smooth = (t) => t * t * (3 - 2 * t)
const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

export function useJourney() {
  useEffect(() => {
    const calm = reducedMotion()
    const stops = [...document.querySelectorAll('[data-stop]')]
    const panels = stops.map((stop) => stop.querySelector('[data-panel]'))
    const line = document.querySelector('[data-progress]')
    let ranges = []
    let pageEnd = 1
    let frame = 0

    // While a stop fills the window the camera rests. It travels between stops.
    const measure = () => {
      const view = window.innerHeight
      ranges = stops.map((stop) => {
        const start = stop.getBoundingClientRect().top + window.scrollY
        return { start, end: Math.max(start, start + stop.offsetHeight - view) }
      })
      pageEnd = Math.max(1, document.documentElement.scrollHeight - view)
      update()
    }

    const update = () => {
      const y = window.scrollY
      let at = ranges.length - 1
      for (let i = 0; i < ranges.length - 1; i++) {
        if (y <= ranges[i].end) {
          at = i
          break
        }
        const next = ranges[i + 1].start
        if (y < next) {
          at = i + smooth((y - ranges[i].end) / (next - ranges[i].end))
          break
        }
      }
      journey.at = at
      journey.progress = clamp(y / pageEnd, 0, 1)
      if (line) line.style.setProperty('--progress', journey.progress)
      setJourney({ stop: Math.round(at) })

      // Text panels swing in and out in 3D as you pass them.
      if (!calm) {
        panels.forEach((panel, i) => {
          if (!panel) return
          const away = clamp(at - i, -1, 1)
          const hidden = clamp((Math.abs(away) - 0.12) / 0.5, 0, 1)
          panel.style.opacity = 1 - hidden
          panel.style.setProperty('--turn', `${away * -48}deg`)
          panel.style.setProperty('--depth', `${-Math.abs(away) * 420}px`)
        })
      }
    }

    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
    }
  }, [])
}

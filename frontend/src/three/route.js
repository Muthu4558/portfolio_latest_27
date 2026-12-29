import { CatmullRomCurve3, Vector3 } from 'three'
import { projects } from '../data/portfolio'

const v = (x, y, z) => new Vector3(x, y, z)

// Where things stand in the world. The voyage goes along -z.
export const PLACES = {
  about: v(-6.5, 0, -40),
  skills: v(0, 0, -76),
  projects: projects.map((_, i) => ({ side: i % 2 ? -1 : 1, position: v(i % 2 ? -7.4 : 7.4, 0, -114 - i * 20) })),
}
const lastScreen = -114 - (projects.length - 1) * 20
PLACES.apps = v(0, 0, lastScreen - 36)
PLACES.lighthouse = v(-7.5, 0, PLACES.apps.z - 42)
PLACES.contact = v(0, 0, PLACES.lighthouse.z - 40)

// One entry per stop on the page, in the same order.
// cam: camera, look: what it looks at, side: which half of the window the 3D object uses
// boat: where the paper boat waits, lamp: the warm light at that stop, via: a point the camera flies through on the way to the next stop
export const STOPS = [
  { cam: v(0, 3.4, 18.5), look: v(0, 1.75, 0), side: 0, boat: v(2.9, 0, 10), lamp: v(5, 6, 6), via: v(2.4, 9.5, -6), viaLook: v(-2, 3, -26) },
  { cam: v(-1, 4.2, -21.5), look: v(-6.4, 2.6, -40), side: -1, boat: v(-3, 0, -32), lamp: v(-4.5, 4.6, -37.5), via: v(4.5, 9.5, -42) },
  { cam: v(0, 11.2, -55.5), look: v(0, 1.3, -76), side: 1, boat: v(-1.5, 0, -68), lamp: v(3, 8, -72), via: v(0, 11, -84) },
  ...PLACES.projects.map(({ side, position }) => ({
    cam: v(-side * 1.8, 3.8, position.z + 13),
    look: v(position.x, 4.1, position.z),
    side,
    boat: v(side * 2.2, 0, position.z + 2.5),
    lamp: v(position.x - side * 5, 5, position.z + 6),
  })),
  { cam: v(0, 4.8, PLACES.apps.z + 20.5), look: v(0.3, 3.9, PLACES.apps.z), side: 1, boat: v(-1.2, 0, PLACES.apps.z + 7.5), lamp: v(-3, 8, PLACES.apps.z + 7), via: v(0, 13.5, PLACES.apps.z - 4) },
  { cam: v(2, 4.4, PLACES.lighthouse.z + 21), look: v(-7, 5.4, PLACES.lighthouse.z), side: -1, boat: v(-3.2, 0, PLACES.lighthouse.z + 9), lamp: v(-3.5, 4.5, PLACES.lighthouse.z + 6), via: v(7, 6, PLACES.lighthouse.z - 6) },
  { cam: v(0, 3, PLACES.contact.z + 12), look: v(0, 1.7, PLACES.contact.z), side: 1, boat: v(5, 0, PLACES.contact.z - 9), lamp: v(3, 4, PLACES.contact.z + 4) },
  { cam: v(0, 9, PLACES.contact.z + 4), look: v(0, 9.5, PLACES.contact.z - 60), side: 0, boat: v(5, 0, PLACES.contact.z - 34), lamp: v(3, 6, PLACES.contact.z - 6) },
]

// Smooth paths through every stop and every halfway point.
function path(pick, pickVia) {
  const points = []
  STOPS.forEach((stop, i) => {
    points.push(pick(stop))
    const next = STOPS[i + 1]
    if (next) points.push(pickVia(stop) ?? pick(stop).clone().lerp(pick(next), 0.5))
  })
  return new CatmullRomCurve3(points, false, 'catmullrom', 0.35)
}

export const cameraPath = path((stop) => stop.cam, (stop) => stop.via)
export const lookPath = path((stop) => stop.look, (stop) => stop.viaLook)
export const lampPath = path((stop) => stop.lamp, () => null)

// The paper boat keeps a little ahead of the camera, always on the water.
export const boatPath = path((stop) => stop.boat, () => null)

export const at = (curve, stop, target) => curve.getPoint(Math.min(1, Math.max(0, stop / (STOPS.length - 1))), target)

// How far the night has gone: 0 = dusk, 1 = deep night, 2 = sunrise
export function hour(stop) {
  const last = STOPS.length - 1
  if (stop <= 2) return stop / 2
  if (stop < last - 3) return 1
  return 1 + Math.min(1, (stop - (last - 3)) / 2)
}

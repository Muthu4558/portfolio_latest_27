import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, MathUtils, Vector3 } from 'three'
import { reducedMotion } from '../lib/device'
import { journey } from '../lib/journey'
import { STOPS, at, boatPath, cameraPath, hour, lampPath, lookPath } from './route'
import { glowTexture } from './textures'
import { swell, voyage } from './position'

const { damp, lerp, clamp } = MathUtils

const look = new Vector3()
const place = new Vector3()
const ahead = new Vector3()
const warm = new Color('#ffb070')
const cool = new Color('#9cc8e8')

// A folded paper boat, built from flat triangles.
function paperBoat() {
  const p = {
    bow: [0, 0.95, -1.75], stern: [0, 0.95, 1.75],
    left: [-0.72, 0.52, 0], right: [0.72, 0.52, 0],
    keelA: [0, 0, -0.85], keelB: [0, 0, 0.85],
    peak: [0, 1.75, 0], sailA: [0, 0.35, -0.95], sailB: [0, 0.35, 0.95],
  }
  const faces = [
    ['bow', 'keelA', 'left'], ['keelA', 'keelB', 'left'], ['keelB', 'stern', 'left'],
    ['bow', 'right', 'keelA'], ['keelA', 'right', 'keelB'], ['keelB', 'right', 'stern'],
    ['peak', 'sailA', 'left'], ['peak', 'left', 'sailB'],
    ['peak', 'right', 'sailA'], ['peak', 'sailB', 'right'],
  ]
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(faces.flat().flatMap((name) => p[name]), 3))
  geometry.computeVertexNormals()
  return geometry
}

// Moves the camera, the boat and the lights along the route.
export default function Voyage({ light }) {
  const boat = useRef(null)
  const lamp = useRef(null)
  const sun = useRef(null)
  const air = useRef(null)
  const sway = useRef({ x: 0, y: 0, heading: Math.PI })
  const still = useMemo(reducedMotion, [])
  const hull = useMemo(paperBoat, [])
  const glow = useMemo(glowTexture, [])

  // Priority -1: everything else in the scene reads the position after this.
  useFrame(({ camera, clock, pointer, size }, delta) => {
    const dt = Math.min(delta, 0.05)
    const time = still ? 0 : clock.elapsedTime
    // When the page jumps far (a menu link), do not fly through every stop at once.
    if (Math.abs(journey.at - voyage.at) > 2.5) voyage.at = journey.at - Math.sign(journey.at - voyage.at) * 1.2
    voyage.at = still ? journey.at : damp(voyage.at, journey.at, 4.2, dt)
    voyage.intro = still ? 1 : Math.min(1, voyage.intro + dt / 2.6)
    const stop = voyage.at

    const tall = size.width / size.height < 0.95
    const i = clamp(Math.floor(stop), 0, STOPS.length - 2)
    const side = lerp(STOPS[i].side, STOPS[i + 1].side, stop - i)

    at(cameraPath, stop, camera.position)
    at(lookPath, stop, look)
    // On phones the portrait stands above the name, so look a little higher.
    if (tall) look.y += Math.max(0, 1 - stop) * 3.5
    if (tall) camera.position.sub(look).multiplyScalar(1.34).add(look)

    // The opening shot glides down to the sea.
    const settle = (1 - voyage.intro) ** 3
    camera.position.y += settle * 11
    camera.position.z += settle * 16

    const s = sway.current
    s.x = damp(s.x, still || tall ? 0 : pointer.x, 2.5, dt)
    s.y = damp(s.y, still || tall ? 0 : pointer.y, 2.5, dt)
    camera.position.x += s.x * 0.9
    camera.position.y = Math.max(1.4, camera.position.y + s.y * 0.45)
    camera.lookAt(look)

    // Slide the picture so the 3D object and the words each get their own half.
    camera.fov = tall ? 60 : 45
    camera.setViewOffset(
      size.width,
      size.height,
      tall ? 0 : -side * size.width * 0.215,
      tall ? size.height * 0.2 : 0,
      size.width,
      size.height,
    )

    at(boatPath, stop, place)
    at(boatPath, stop + 0.06, ahead)
    ahead.sub(place)
    const moving = clamp(Math.abs(journey.at - stop) * 9, 0, 1)
    const heading = Math.atan2(-ahead.x, -ahead.z) * moving + 0.95 * (1 - moving)
    s.heading = damp(s.heading, heading, 2, dt)
    boat.current.position.set(place.x, swell(place.x, place.z, time) - 0.12, place.z)
    boat.current.rotation.set(Math.sin(time * 1.1) * 0.05, s.heading, Math.sin(time * 0.8) * 0.08)

    at(lampPath, stop, lamp.current.position)
    const now = hour(stop)
    const dawn = clamp(now - 1, 0, 1)
    sun.current.position.set(camera.position.x - 14, 20, camera.position.z + 6)
    sun.current.target.position.set(look.x, 0, look.z)
    sun.current.target.updateMatrixWorld()
    sun.current.color.lerpColors(cool, warm, now < 1 ? 1 - now : dawn)
    sun.current.intensity = now < 1 ? lerp(2, 1.25, now) : lerp(1.25, 2.6, dawn)
    air.current.intensity = now < 1 ? lerp(1.1, 0.75, now) : lerp(0.75, 1.7, dawn)
  }, -1)

  return (
    <>
      <hemisphereLight ref={air} args={['#cfe6f2', '#12384c', 1]} />
      <directionalLight
        ref={sun}
        castShadow={!light}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-far={70}
        shadow-bias={-0.0008}
        shadow-normalBias={0.05}
      />
      <pointLight ref={lamp} color="#ffb066" intensity={95} distance={26} decay={1.7} />
      <group ref={boat} scale={0.78}>
        <mesh geometry={hull} castShadow>
          <meshStandardMaterial color="#fbf6ec" roughness={0.85} side={DoubleSide} flatShading emissive="#ffb066" emissiveIntensity={0.16} />
        </mesh>
        <mesh position={[0, 1.05, -1.25]}>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshBasicMaterial color="#ffe2b0" toneMapped={false} />
        </mesh>
        <sprite position={[0, 1.05, -1.25]} scale={3.2}>
          <spriteMaterial map={glow} color="#ffb258" transparent depthWrite={false} blending={AdditiveBlending} opacity={0.85} />
        </sprite>
        <pointLight position={[0, 1.4, -1.2]} color="#ffb258" intensity={14} distance={9} decay={1.8} />
      </group>
    </>
  )
}

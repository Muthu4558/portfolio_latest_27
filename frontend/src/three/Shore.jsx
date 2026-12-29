import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, DoubleSide, LatheGeometry, MathUtils, Object3D, Vector2 } from 'three'
import { reducedMotion } from '../lib/device'
import { journey } from '../lib/journey'
import { Lantern, Palm, rock } from './Island'
import { PLACES, STOPS } from './route'
import { beamTexture, glowTexture } from './textures'
import { swell, voyage } from './position'

const { damp, clamp } = MathUtils
const LIGHTHOUSE = STOPS.length - 3
const CONTACT = STOPS.length - 2

export function Lighthouse() {
  const root = useRef(null)
  const beams = useRef(null)
  const island = useMemo(() => rock(5.2, 2, 4, 0.5), [])
  const stone = useMemo(() => rock(1.5, 1.1, 8, 0.8), [])
  const beam = useMemo(beamTexture, [])
  const glow = useMemo(glowTexture, [])

  useFrame(({ clock }) => {
    root.current.visible = Math.abs(voyage.at - LIGHTHOUSE) < 1.8
    if (!reducedMotion()) beams.current.rotation.y = clock.elapsedTime * 0.55
  })

  const bands = [
    ['#f6efe4', 1.62, 1.44], ['#e9664f', 1.44, 1.28], ['#f6efe4', 1.28, 1.13], ['#e9664f', 1.13, 1],
  ]
  return (
    <group ref={root} position={PLACES.lighthouse}>
      <mesh geometry={island} castShadow receiveShadow>
        <meshStandardMaterial color="#6d7f7c" roughness={0.95} flatShading />
      </mesh>
      <mesh geometry={stone} position={[4.6, 0, 1.8]}>
        <meshStandardMaterial color="#5a6c6b" roughness={0.95} flatShading />
      </mesh>
      <group position-y={0.9}>
        {bands.map(([color, bottom, top], i) => (
          <mesh key={i} position-y={1 + i * 1.9} castShadow receiveShadow>
            <cylinderGeometry args={[top, bottom, 1.9, 48]} />
            <meshStandardMaterial color={color} roughness={0.55} />
          </mesh>
        ))}
        {[[0, 1.9], [0.08, 5.4]].map(([x, y]) => (
          <mesh key={y} position={[x, y, y > 3 ? 1.2 : 1.55]}>
            <boxGeometry args={[0.42, 0.72, 0.1]} />
            <meshBasicMaterial color="#ffd594" toneMapped={false} />
          </mesh>
        ))}
        <mesh position-y={7.75} castShadow>
          <cylinderGeometry args={[1.42, 1.2, 0.24, 48]} />
          <meshStandardMaterial color="#1d3b4e" roughness={0.5} />
        </mesh>
        <mesh position-y={8.45}>
          <cylinderGeometry args={[0.72, 0.72, 1.2, 32]} />
          <meshBasicMaterial color="#fff1cc" toneMapped={false} />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI) / 4) * 0.84, 8.45, Math.sin((i * Math.PI) / 4) * 0.84]}>
            <cylinderGeometry args={[0.035, 0.035, 1.25, 8]} />
            <meshStandardMaterial color="#1d3b4e" />
          </mesh>
        ))}
        <mesh position-y={9.5} castShadow>
          <coneGeometry args={[1.12, 0.95, 48]} />
          <meshStandardMaterial color="#e9664f" roughness={0.5} />
        </mesh>
        <mesh position-y={10.05}>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color="#ffc27a" metalness={0.8} roughness={0.3} />
        </mesh>
        <sprite position-y={8.45} scale={9}>
          <spriteMaterial map={glow} color="#ffd594" transparent depthWrite={false} blending={AdditiveBlending} opacity={0.85} />
        </sprite>
        <group ref={beams} position-y={8.45}>
          {[1, -1].map((way) => (
            <mesh key={way} position-x={way * 14} rotation-z={(way * Math.PI) / 2}>
              <cylinderGeometry args={[0.35, 3, 28, 40, 1, true]} />
              <meshBasicMaterial map={beam} color="#ffe0a8" transparent depthWrite={false} side={DoubleSide} blending={AdditiveBlending} opacity={0.3} fog={false} />
            </mesh>
          ))}
        </group>
      </group>
      <Palm position={[-2.9, 0.9, 1.4]} height={3.6} lean={-0.9} />
      <Lantern position={[2.7, 1.55, 2.3]} />
    </group>
  )
}

// Carries your message out to sea when the contact form is sent.
export function Bottle() {
  const root = useRef(null)
  const glowing = useRef(null)
  const trip = useRef(0)
  const glow = useMemo(glowTexture, [])
  const [glass, note] = useMemo(() => {
    const outline = [[0, 0], [0.78, 0], [0.86, 0.1], [0.86, 2.15], [0.72, 2.6], [0.36, 2.95], [0.3, 3.2], [0.3, 3.85], [0.38, 3.88], [0.38, 4.04], [0.26, 4.04]]
    return [
      new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), 56),
      new LatheGeometry(Array.from({ length: 10 }, (_, i) => new Vector2(0.34 + Math.sin((i / 9) * Math.PI) * -0.05, i * 0.2)), 28),
    ]
  }, [])
  useEffect(
    () => () => {
      glass.dispose()
      note.dispose()
    },
    [glass, note],
  )

  useFrame(({ clock }, delta) => {
    root.current.visible = voyage.at > CONTACT - 1.5
    if (!root.current.visible) return
    const time = reducedMotion() ? 0 : clock.elapsedTime
    const { delivery } = journey
    const dt = Math.min(delta, 0.05)

    // Sent: the bottle sails towards the sun, then a new one floats in.
    if (delivery === 'stored') trip.current = Math.min(1, trip.current + dt / 5)
    else trip.current = damp(trip.current, 0, 3, dt)
    const gone = trip.current ** 2
    const busy = delivery === 'sending' ? 1 : 0

    root.current.position.set(gone * 13, 0.15 + swell(0, PLACES.contact.z, time) * 1.5 - busy * 0.1, PLACES.contact.z - gone * 70)
    root.current.rotation.set(
      0.22 + Math.sin(time * 1.1) * 0.06,
      0.4 + Math.sin(time * 0.4) * 0.25,
      -0.42 + Math.sin(time * (busy ? 9 : 0.9)) * (busy ? 0.12 : 0.09),
    )
    glowing.current.opacity = damp(glowing.current.opacity, busy || delivery === 'stored' ? 0.8 : 0.12, 4, dt)
  })

  return (
    <group ref={root} position={PLACES.contact}>
      <group position-y={-1} scale={1.18}>
        <mesh geometry={glass}>
          <meshPhysicalMaterial color="#3fae98" roughness={0.08} metalness={0} transparent opacity={0.5} side={DoubleSide} clearcoat={1} depthWrite={false} />
        </mesh>
        <mesh geometry={note} position={[0.1, 0.45, 0]} rotation-z={-0.13}>
          <meshStandardMaterial color="#fff3dc" roughness={0.9} side={DoubleSide} emissive="#ffc27a" emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[0.1, 1.35, 0]} rotation={[Math.PI / 2, 0.13, 0]}>
          <torusGeometry args={[0.33, 0.05, 12, 32]} />
          <meshStandardMaterial color="#e9664f" roughness={0.5} />
        </mesh>
        <mesh position-y={4.05} castShadow>
          <cylinderGeometry args={[0.31, 0.26, 0.55, 24]} />
          <meshStandardMaterial color="#b98455" roughness={0.9} />
        </mesh>
        <sprite position-y={1.7} scale={5.5}>
          <spriteMaterial ref={glowing} map={glow} color="#ffc27a" transparent depthWrite={false} blending={AdditiveBlending} opacity={0.12} />
        </sprite>
      </group>
    </group>
  )
}

// Small lamps floating along the route, and dark hills far away.
export function Lamps({ light }) {
  const cups = useRef(null)
  const flames = useRef(null)
  const count = light ? 50 : 90
  const glow = useMemo(glowTexture, [])
  const helper = useMemo(() => new Object3D(), [])

  const [spots, halo] = useMemo(() => {
    const start = 8
    const length = start - PLACES.contact.z + 30
    // The same "random" pattern on every visit
    const random = (i, salt) => {
      const value = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
      return value - Math.floor(value)
    }
    const list = Array.from({ length: count }, (_, i) => {
      const side = i % 2 ? 1 : -1
      return { x: side * (12.5 + random(i, 1) ** 1.6 * 26), z: start - ((i + random(i, 2)) / count) * length, size: 0.75 + random(i, 3) * 0.6 }
    })
    return [list, new Float32Array(list.flatMap(({ x, z }) => [x, 0.55, z]))]
  }, [count])

  useFrame(({ clock }) => {
    const time = reducedMotion() ? 0 : clock.elapsedTime
    spots.forEach(({ x, z, size }, i) => {
      helper.position.set(x, swell(x, z, time) + 0.1, z)
      helper.scale.setScalar(size)
      helper.updateMatrix()
      cups.current.setMatrixAt(i, helper.matrix)
      helper.position.y += 0.34 * size
      helper.updateMatrix()
      flames.current.setMatrixAt(i, helper.matrix)
    })
    cups.current.instanceMatrix.needsUpdate = true
    flames.current.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <instancedMesh ref={cups} args={[undefined, undefined, count]} frustumCulled={false}>
        <cylinderGeometry args={[0.42, 0.22, 0.26, 18]} />
        <meshStandardMaterial color="#b4583c" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={flames} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[0.11, 10, 12]} />
        <meshBasicMaterial color="#ffe0a3" toneMapped={false} />
      </instancedMesh>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[halo, 3]} />
        </bufferGeometry>
        <pointsMaterial map={glow} color="#ffa64d" size={3.4} transparent depthWrite={false} blending={AdditiveBlending} opacity={0.8} />
      </points>
    </>
  )
}

export function Hills() {
  const shapes = useMemo(() => [rock(1, 1, 3, 2), rock(1, 1, 7, 2), rock(1, 1, 11, 2)], [])
  const hills = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const side = i % 2 ? 1 : -1
        const wobble = Math.abs(Math.sin(i * 12.9))
        return {
          position: [side * (62 + wobble * 45), -2, 20 - i * ((60 - PLACES.contact.z) / 26)],
          scale: [18 + wobble * 22, 7 + Math.abs(Math.sin(i * 4.1)) * 13, 16 + wobble * 12],
          shape: i % 3,
        }
      }),
    [],
  )
  return hills.map(({ position, scale, shape }, i) => (
    <mesh key={i} geometry={shapes[shape]} position={position} scale={scale}>
      <meshStandardMaterial color="#1d4a5c" roughness={1} />
    </mesh>
  ))
}

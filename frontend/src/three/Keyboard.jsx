import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { MathUtils } from 'three'
import { skillGroups } from '../data/portfolio'
import { reducedMotion } from '../lib/device'
import { journey, setJourney } from '../lib/journey'
import { PLACES } from './route'
import { keyTexture } from './textures'
import { swell, voyage } from './position'

const { damp } = MathUtils
const WIDTH = 13
const ROW = 2.35
const GAP = 0.24

function Key({ skill, group, color, width, x, z, index, ready }) {
  const cap = useRef(null)
  const face = useRef(null)
  const travel = useRef(0)
  const texture = useMemo(() => keyTexture(skill, color, width / ROW), [color, ready, skill, width])
  useEffect(() => () => texture.dispose(), [texture])

  useFrame(({ clock }, delta) => {
    if (Math.abs(voyage.at - 2) > 1.2) return
    const picked = journey.key === skill || journey.key === group
    // With nothing picked, a quiet wave of key presses runs across the board.
    const idle = !journey.key && !reducedMotion() ? Math.max(0, Math.sin(clock.elapsedTime * 1.5 - index * 0.55) - 0.86) * 4 : 0
    travel.current = damp(travel.current, picked ? 1 : idle, 14, delta)
    cap.current.position.y = 0.72 - travel.current * 0.36
    face.current.emissiveIntensity = 0.12 + travel.current * 0.5
  })

  return (
    <group
      position={[x, 0, z]}
      onPointerOver={(event) => {
        event.stopPropagation()
        if (Math.abs(voyage.at - 2) < 0.5) setJourney({ key: skill })
      }}
      onPointerOut={() => journey.key === skill && setJourney({ key: null })}
    >
      <group ref={cap}>
        <RoundedBox args={[width - GAP, 0.95, ROW - GAP]} radius={0.2} smoothness={5} castShadow receiveShadow>
          <meshPhysicalMaterial color={color} roughness={0.42} clearcoat={0.5} />
        </RoundedBox>
        <mesh rotation-x={-Math.PI / 2} position-y={0.479}>
          <planeGeometry args={[width - GAP - 0.44, ROW - GAP - 0.44]} />
          <meshStandardMaterial ref={face} map={texture} emissiveMap={texture} emissive="#ffffff" roughness={0.5} />
        </mesh>
      </group>
    </group>
  )
}

// Every skill is a key. Picking a group on the page presses its whole row.
export default function Keyboard() {
  const root = useRef(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    document.fonts.load('600 60px Poppins').finally(() => setReady(true))
  }, [])

  const keys = useMemo(() => {
    let index = 0
    return skillGroups.flatMap(({ title, color, skills }, row) => {
      const width = WIDTH / skills.length
      return skills.map((skill, i) => ({
        skill,
        group: title,
        color,
        width,
        index: index++,
        x: -WIDTH / 2 + width * (i + 0.5),
        z: (row - (skillGroups.length - 1) / 2) * ROW,
      }))
    })
  }, [])
  const depth = skillGroups.length * ROW

  useFrame(({ clock }) => {
    const time = reducedMotion() ? 0 : clock.elapsedTime
    root.current.visible = Math.abs(voyage.at - 2) < 0.95
    // The keyboard comes up from under the sea as you arrive.
    const sunk = MathUtils.smoothstep(2 - voyage.at, 0.3, 0.95)
    root.current.position.y = 1.7 - sunk * 9 + swell(0, PLACES.skills.z, time) * 1.6
    root.current.rotation.set(0.5 + Math.sin(time * 0.7) * 0.02, -0.12, Math.sin(time * 0.55) * 0.025)
  })

  return (
    <group ref={root} position={PLACES.skills}>
      <RoundedBox args={[WIDTH + 0.9, 0.85, depth + 0.9]} radius={0.3} smoothness={6} castShadow receiveShadow>
        <meshPhysicalMaterial color="#123a52" roughness={0.35} clearcoat={0.8} />
      </RoundedBox>
      <mesh position-y={0.44} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[WIDTH + 0.1, depth + 0.1]} />
        <meshBasicMaterial color="#0a2233" />
      </mesh>
      {keys.map((key) => (
        <Key key={key.skill} {...key} ready={ready} />
      ))}
    </group>
  )
}

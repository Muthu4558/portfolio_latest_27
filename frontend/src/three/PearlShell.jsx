import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, MathUtils, SRGBColorSpace, TextureLoader } from 'three'
import { suspend } from 'suspend-react'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import { profile } from '../data/portfolio'
import { reducedMotion } from '../lib/device'
import { setJourney } from '../lib/journey'
import { glowTexture } from './textures'
import { swell, voyage } from './position'

const { clamp, damp } = MathUtils

// One half of a scallop shell: a ribbed fan, curved like a shallow bowl.
function valve(radius = 3.4) {
  const across = 110
  const along = 26
  const spread = 1.32
  const positions = []
  const colors = []
  const index = []
  const inner = new Color('#ffe9d6')
  const outer = new Color('#f58e76')
  const color = new Color()
  for (let j = 0; j <= along; j++) {
    const t = j / along
    for (let i = 0; i <= across; i++) {
      const angle = ((i / across) * 2 - 1) * spread
      const rib = Math.cos(angle * 17)
      const edge = 1 - 0.16 * (angle / spread) ** 4
      const r = radius * t * edge * (1 + 0.035 * rib * t)
      positions.push(Math.sin(angle) * r, Math.cos(angle) * r, -0.95 * (1 - (1 - t) ** 2) + 0.95 * t ** 3 * 0.75 + rib * 0.085 * t)
      color.lerpColors(inner, outer, clamp(t * 1.15 - 0.25 + (rib < 0 ? 0.13 : 0) + (Math.sin(t * 26) > 0.86 ? 0.12 : 0), 0, 1))
      colors.push(color.r, color.g, color.b)
      if (i < across && j < along) {
        const a = j * (across + 1) + i
        index.push(a, a + across + 1, a + 1, a + 1, a + across + 1, a + across + 2)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

async function loadFont() {
  const response = await fetch('/fonts/poppins-bold.json')
  if (!response.ok || !response.headers.get('content-type')?.includes('json')) {
    throw new Error('public/fonts/poppins-bold.json is missing')
  }
  return new FontLoader().parse(await response.json())
}

function nameBlock(font) {
  const width = 11.6
  const line = (text, depth) => {
    const make = (size) =>
      new TextGeometry(text, { font, size, depth, curveSegments: 10, bevelEnabled: true, bevelSize: 0.028, bevelThickness: 0.05, bevelSegments: 3 })
    const probe = make(1)
    probe.computeBoundingBox()
    const size = width / (probe.boundingBox.max.x - probe.boundingBox.min.x)
    probe.dispose()
    const geometry = make(size)
    geometry.computeBoundingBox()
    const { min, max } = geometry.boundingBox
    geometry.translate(-min.x - width / 2, -min.y, -depth / 2)
    return { geometry, height: max.y - min.y }
  }
  const last = line(profile.lastName.toUpperCase(), 0.75)
  const first = line(profile.firstName.toUpperCase(), 0.95)
  return { first: first.geometry, last: last.geometry, step: last.height + 0.34 }
}

const Pearly = (props) => (
  <meshPhysicalMaterial color="#f7f0e6" roughness={0.26} clearcoat={1} clearcoatRoughness={0.18} iridescence={0.7} iridescenceIOR={1.35} iridescenceThicknessMinimum={180} iridescenceThicknessMaximum={420} {...props} />
)

export default function PearlShell() {
  const { size } = useThree()
  const tall = size.width / size.height < 0.95
  const font = suspend(loadFont, ['poppins-bold'])
  const photo = useLoader(TextureLoader, profile.photo)
  photo.colorSpace = SRGBColorSpace
  photo.anisotropy = 8

  const shellShape = useMemo(valve, [])
  const words = useMemo(() => nameBlock(font), [font])
  const glow = useMemo(glowTexture, [])
  useEffect(
    () => () => {
      words.first.dispose()
      words.last.dispose()
    },
    [words],
  )

  useEffect(() => {
    setJourney({ letters: true })
    return () => setJourney({ letters: false })
  }, [])

  const shell = useRef(null)
  const lid = useRef(null)
  const pearl = useRef(null)
  const letters = useRef([])
  const still = useMemo(reducedMotion, [])

  useFrame(({ clock, pointer }, delta) => {
    if (voyage.at > 1.6) return
    const time = still ? 0 : clock.elapsedTime
    // The shell opens and the portrait rises while the page loads.
    const open = 1 - (1 - clamp(voyage.intro * 1.5 - 0.35, 0, 1)) ** 3
    lid.current.rotation.x = MathUtils.lerp(1.42, -0.16, open)
    pearl.current.scale.setScalar(Math.max(0.001, open))
    pearl.current.position.y = 1.25 + open * 1.05 + Math.sin(time * 0.9) * 0.07
    pearl.current.rotation.y = damp(pearl.current.rotation.y, still ? 0 : pointer.x * 0.35, 3, delta)
    pearl.current.rotation.x = damp(pearl.current.rotation.x, still ? 0 : -pointer.y * 0.2, 3, delta)
    shell.current.position.y = swell(6, 0, time) + (tall ? 5.6 : 0.1)
    letters.current.forEach((line, i) => {
      if (!line) return
      const rise = 1 - (1 - clamp(voyage.intro * 1.9 - i * 0.28, 0, 1)) ** 3
      line.position.y = (i === 0 ? words.step : 0) + (rise - 1) * 7 + 0.12
    })
  })

  return (
    <>
      <group position={tall ? [0, 0, 1.5] : [-4.7, 0, 0]} rotation-y={tall ? 0 : 0.14} scale={tall ? 0.8 : 0.92}>
        <mesh ref={(node) => void (letters.current[0] = node)} geometry={words.first} castShadow receiveShadow>
          <Pearly emissive="#8fb4c4" emissiveIntensity={0.22} />
        </mesh>
        <mesh ref={(node) => void (letters.current[1] = node)} geometry={words.last} castShadow receiveShadow>
          <Pearly color="#ffc27a" iridescence={0.25} />
        </mesh>
      </group>

      <group ref={shell} position={tall ? [0, 5.6, -1] : [6.1, 0, 0]} rotation-y={tall ? 0 : -0.24} scale={tall ? 0.98 : 1.28}>
        <mesh geometry={shellShape} rotation-x={-1.62} position={[0, 0.15, -0.55]} scale={[1, 1, -1]} receiveShadow>
          <meshPhysicalMaterial vertexColors side={DoubleSide} roughness={0.38} clearcoat={0.7} iridescence={0.35} />
        </mesh>
        <group ref={lid} position={[0, 0.15, -0.6]}>
          <mesh geometry={shellShape} scale={[1.18, 1.18, 1]} castShadow receiveShadow>
            <meshPhysicalMaterial vertexColors side={DoubleSide} roughness={0.38} clearcoat={0.7} iridescence={0.35} />
          </mesh>
        </group>
        <group ref={pearl} position={[0, 2.2, 0.35]}>
          <sprite scale={7.6} position={[0, 0, -0.5]}>
            <spriteMaterial map={glow} color="#ffcf9a" transparent depthWrite={false} blending={AdditiveBlending} opacity={0.55} />
          </sprite>
          <mesh position={[0, 0, -0.32]} scale={[1, 1, 0.34]} castShadow>
            <sphereGeometry args={[1.62, 48, 48]} />
            <Pearly />
          </mesh>
          <mesh position={[0, 0, 0.245]}>
            <circleGeometry args={[1.42, 72]} />
            <meshBasicMaterial map={photo} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.25]}>
            <torusGeometry args={[1.45, 0.07, 20, 90]} />
            <meshStandardMaterial color="#ffc27a" metalness={0.9} roughness={0.25} emissive="#ff9d45" emissiveIntensity={0.25} />
          </mesh>
        </group>
      </group>
    </>
  )
}

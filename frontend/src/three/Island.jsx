import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, BufferGeometry, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, IcosahedronGeometry, TubeGeometry, Vector3 } from 'three'
import { reducedMotion } from '../lib/device'
import { PLACES } from './route'
import { codeTexture, glowTexture } from './textures'
import { voyage } from './position'

// A rounded lump of rock with a flat top.
export function rock(radius, height, seed = 1, top = 0.55) {
  const geometry = new IcosahedronGeometry(1, 5)
  const position = geometry.attributes.position
  const p = new Vector3()
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i)
    const bump = Math.sin(p.x * 5 + seed) * Math.cos(p.z * 4.3 + seed * 2) * 0.08 + Math.sin(p.y * 9 + p.x * 7 + seed) * 0.035
    p.multiplyScalar(1 + bump)
    p.y = Math.min(p.y, top + bump * 0.3)
    position.setXYZ(i, p.x * radius, p.y * height, p.z * radius)
  }
  geometry.computeVertexNormals()
  return geometry
}

function leaf(length = 2.7) {
  const positions = []
  const index = []
  const steps = 9
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const width = Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.06)) * 0.42
    const x = Math.sin(t * 1.5) * length * 0.72
    const y = Math.cos(t * 2.3) * 0.75 - 0.75 + t * 0.55
    positions.push(x, y - width * 0.45, -width, x, y, 0, x, y - width * 0.45, width)
    if (i < steps) {
      const a = i * 3
      index.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

export function Palm({ height = 5, lean = 1, ...props }) {
  const crown = useRef(null)
  const trunk = useMemo(
    () => new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(lean * 0.25, height * 0.45, 0), new Vector3(lean, height, 0)]), 20, 0.16, 9),
    [height, lean],
  )
  const frond = useMemo(leaf, [])
  useEffect(
    () => () => {
      trunk.dispose()
      frond.dispose()
    },
    [frond, trunk],
  )
  useFrame(({ clock }) => {
    if (!reducedMotion()) crown.current.rotation.z = Math.sin(clock.elapsedTime * 0.8 + height) * 0.05
  })
  return (
    <group {...props}>
      <mesh geometry={trunk} castShadow>
        <meshStandardMaterial color="#8a5f45" roughness={0.9} />
      </mesh>
      <group ref={crown} position={[lean, height, 0]}>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} geometry={frond} rotation-y={(i / 9) * Math.PI * 2 + (i % 2) * 0.2} scale={i % 2 ? 0.86 : 1} castShadow>
            <meshStandardMaterial color={i % 2 ? '#2f9a78' : '#1f7f66'} roughness={0.7} side={DoubleSide} />
          </mesh>
        ))}
        {[0, 2.1, 4.2].map((turn) => (
          <mesh key={turn} position={[Math.cos(turn) * 0.24, -0.22, Math.sin(turn) * 0.24]}>
            <sphereGeometry args={[0.19, 16, 16]} />
            <meshStandardMaterial color="#6b4a2f" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function Lantern(props) {
  const glow = useMemo(glowTexture, [])
  return (
    <group {...props}>
      <mesh>
        <cylinderGeometry args={[0.2, 0.24, 0.5, 16]} />
        <meshBasicMaterial color="#ffd594" toneMapped={false} />
      </mesh>
      {[-0.29, 0.29].map((y) => (
        <mesh key={y} position-y={y}>
          <cylinderGeometry args={[0.27, 0.27, 0.08, 16]} />
          <meshStandardMaterial color="#5d3b28" roughness={0.6} />
        </mesh>
      ))}
      <sprite scale={4.4}>
        <spriteMaterial map={glow} color="#ffae52" transparent depthWrite={false} blending={AdditiveBlending} opacity={0.7} />
      </sprite>
    </group>
  )
}

// The island in the About section: a desk by the sea.
export default function Island() {
  const ground = useMemo(() => rock(4.6, 1.5, 2, 0.5), [])
  const sand = useMemo(() => rock(5.8, 0.7, 5, 0.4), [])
  const code = useMemo(codeTexture, [])
  const root = useRef(null)
  useFrame(() => {
    root.current.visible = Math.abs(voyage.at - 1) < 1.5
  })

  return (
    <group ref={root} position={PLACES.about}>
      <mesh geometry={sand} receiveShadow>
        <meshStandardMaterial color="#e2c08f" roughness={0.95} />
      </mesh>
      <mesh geometry={ground} position-y={0.05} receiveShadow castShadow>
        <meshStandardMaterial color="#4b8f6d" roughness={0.9} />
      </mesh>
      <Palm position={[-2.4, 0.7, -1.2]} height={5.6} lean={-1.1} />
      <Palm position={[2.7, 0.6, -2]} height={4.4} lean={1.2} rotation-y={0.5} />

      <group position={[0.1, 0.8, 0.9]} rotation-y={0.34}>
        <RoundedBox args={[4, 0.16, 1.7]} radius={0.05} position-y={1.35} castShadow receiveShadow>
          <meshStandardMaterial color="#a86a45" roughness={0.6} />
        </RoundedBox>
        {[[-1.8, -0.65], [1.8, -0.65], [-1.8, 0.65], [1.8, 0.65]].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, 0.65, z]} castShadow>
            <cylinderGeometry args={[0.07, 0.05, 1.35, 10]} />
            <meshStandardMaterial color="#7d4b31" roughness={0.7} />
          </mesh>
        ))}
        <group position={[-0.15, 1.45, -0.05]}>
          <RoundedBox args={[2.1, 0.07, 1.3]} radius={0.03} position={[0, 0.02, 0.25]} castShadow>
            <meshStandardMaterial color="#c9d6dc" metalness={0.6} roughness={0.35} />
          </RoundedBox>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.06, 0.12]}>
            <planeGeometry args={[1.85, 0.7]} />
            <meshStandardMaterial color="#20384c" roughness={0.7} />
          </mesh>
          <group position={[0, 0.04, -0.4]} rotation-x={-0.24}>
            <RoundedBox args={[2.1, 1.4, 0.07]} radius={0.04} position-y={0.7} castShadow>
              <meshStandardMaterial color="#c9d6dc" metalness={0.6} roughness={0.35} />
            </RoundedBox>
            <mesh position={[0, 0.71, 0.04]}>
              <planeGeometry args={[1.96, 1.225]} />
              <meshBasicMaterial map={code} toneMapped={false} />
            </mesh>
          </group>
        </group>
        <mesh position={[1.35, 1.6, 0.25]} castShadow>
          <cylinderGeometry args={[0.17, 0.14, 0.34, 20]} />
          <meshStandardMaterial color="#ff7f66" roughness={0.4} />
        </mesh>
        <Lantern position={[1.5, 1.78, -0.45]} />
      </group>
    </group>
  )
}

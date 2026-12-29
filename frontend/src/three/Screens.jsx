import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AdditiveBlending, MathUtils } from 'three'
import { apps, projects } from '../data/portfolio'
import { reducedMotion } from '../lib/device'
import { PLACES } from './route'
import { SCREEN, glowTexture, loadImage, screenTexture } from './textures'
import { swell, voyage } from './position'
import { CanvasTexture, SRGBColorSpace } from 'three'

const FIRST = 3 // the stop number of the first project
const WIDTH = 9.4
const HEIGHT = (WIDTH * SCREEN.height) / SCREEN.width

function useTexture(src, make) {
  const [texture, setTexture] = useState(null)
  useEffect(() => {
    let made
    let cancelled = false
    loadImage(src)
      .then((image) => {
        if (cancelled) return
        made = make(image)
        setTexture(made)
      })
      .catch((error) => console.warn(error.message))
    return () => {
      cancelled = true
      made?.dispose()
    }
  }, [make, src])
  return texture
}

function Screen({ project, index }) {
  const { side, position } = PLACES.projects[index]
  const root = useRef(null)
  const make = useMemo(() => (image) => screenTexture(image, new URL(project.url).hostname.replace('www.', '')), [project.url])
  const texture = useTexture(project.image, make)
  const glow = useMemo(glowTexture, [])

  useFrame(({ clock }) => {
    const time = reducedMotion() ? 0 : clock.elapsedTime
    const away = voyage.at - (FIRST + index)
    root.current.visible = Math.abs(away) < 3
    // The next screen rises out of the water as you get close.
    const sunk = MathUtils.smoothstep(-away, 0.25, 0.95)
    root.current.position.y = swell(position.x, position.z, time) - sunk * 8.5
    root.current.rotation.y = -side * (0.44 - Math.max(0, away) * 0.3) + Math.sin(time * 0.5 + index) * 0.02
  })

  return (
    <group ref={root} position={position}>
      <group position-y={4.35}>
        <RoundedBox args={[WIDTH + 0.5, HEIGHT + 0.5, 0.42]} radius={0.18} smoothness={5} castShadow>
          <meshPhysicalMaterial color="#17384e" roughness={0.35} clearcoat={0.8} />
        </RoundedBox>
        <mesh position-z={0.22} visible={Boolean(texture)}>
          <planeGeometry args={[WIDTH, HEIGHT]} />
          <meshBasicMaterial key={texture ? 'on' : 'off'} map={texture} toneMapped={false} fog={false} />
        </mesh>
        <sprite position-z={-1.4} scale={[24, 16, 1]}>
          <spriteMaterial map={glow} color={index % 2 ? '#ffb95e' : '#58c9d8'} transparent depthWrite={false} blending={AdditiveBlending} opacity={0.35} />
        </sprite>
      </group>
      {[-3, 3].map((x) => (
        <mesh key={x} position={[x, 0.4, -0.15]} castShadow>
          <cylinderGeometry args={[0.17, 0.24, 3.4, 14]} />
          <meshStandardMaterial color="#a86a45" roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

const toPhone = (image) => {
  const canvas = document.createElement('canvas')
  canvas.width = 600
  canvas.height = 1240
  const ctx = canvas.getContext('2d')
  ctx.beginPath()
  ctx.roundRect(0, 0, 600, 1240, 66)
  ctx.clip()
  ctx.fillStyle = '#f7fafc'
  ctx.fillRect(0, 0, 600, 1240)
  ctx.drawImage(image, 0, 62, 600, 1140)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function Phone({ app, index }) {
  const root = useRef(null)
  const texture = useTexture(app.image, toPhone)
  const x = (index - (apps.length - 1) / 2) * 4.35
  const stop = FIRST + projects.length

  useFrame(({ clock }) => {
    const time = reducedMotion() ? 0 : clock.elapsedTime
    const near = 1 - MathUtils.clamp(Math.abs(voyage.at - stop) * 1.3 - index * 0.05, 0, 1)
    root.current.visible = Math.abs(voyage.at - stop) < 1.4
    const eased = near * near * (3 - 2 * near)
    root.current.position.set(x, 4.3 + Math.sin(time * 0.9 + index * 1.7) * 0.22 - (1 - eased) * 9, PLACES.apps.z + (index === 1 ? 1.2 : 0))
    // Each phone makes one full turn as it rises.
    root.current.rotation.set(0, (1 - eased) * Math.PI * 2 - x * 0.055 + Math.sin(time * 0.6 + index) * 0.09, -x * 0.008)
  })

  return (
    <group ref={root}>
      <RoundedBox args={[3.72, 7.62, 0.42]} radius={0.2} smoothness={6} castShadow>
        <meshPhysicalMaterial color="#1b2f3d" metalness={0.5} roughness={0.25} clearcoat={1} />
      </RoundedBox>
      <mesh position-z={0.216} visible={Boolean(texture)}>
        <planeGeometry args={[3.44, 7.11]} />
        <meshBasicMaterial key={texture ? 'on' : 'off'} map={texture} transparent toneMapped={false} fog={false} />
      </mesh>
      {/* Camera bump on the back, seen while the phone turns */}
      <RoundedBox args={[1.2, 1.2, 0.14]} radius={0.06} position={[0.95, 2.9, -0.25]}>
        <meshStandardMaterial color="#0f1f2b" roughness={0.3} />
      </RoundedBox>
    </group>
  )
}

export default function Screens() {
  return (
    <>
      {projects.map((project, i) => (
        <Screen key={project.url} project={project} index={i} />
      ))}
      {apps.map((app, i) => (
        <Phone key={app.url} app={app} index={i} />
      ))}
    </>
  )
}

import { Environment, Lightformer, PerformanceMonitor, Preload } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { Component, Suspense, useMemo, useRef, useState } from 'react'
import { setJourney } from '../lib/journey'
import Island from './Island'
import Keyboard from './Keyboard'
import PearlShell from './PearlShell'
import Screens from './Screens'
import Sea from './Sea'
import { Bottle, Hills, Lamps, Lighthouse } from './Shore'
import Voyage from './Voyage'

// Loads one part of the world by itself. If a file is missing, only that part is left out.
class Part extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error(`3D part "${this.props.name}" could not load:`, error)
  }

  render() {
    return this.state.failed ? null : <Suspense fallback={null}>{this.props.children}</Suspense>
  }
}

// Tells the page that the first pictures have been drawn.
function Ready() {
  const frames = useRef(0)
  useFrame(() => {
    frames.current += 1
    if (frames.current === 3) setJourney({ world: 'ready' })
  })
  return null
}

// The whole 3D world. It fills the window and stays put while the page scrolls over it.
export default function World() {
  // Phones get a lighter version: smaller reflections and no moving shadows.
  const light = useMemo(() => window.matchMedia('(max-width: 900px), (pointer: coarse)').matches, [])
  const [slow, setSlow] = useState(false)
  const [round, setRound] = useState(0)

  // The browser can take the graphics card away, for example after sleep. Start the scene again.
  const watch = ({ gl }) => {
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', () => {
      setTimeout(() => {
        if (!canvas.isConnected || !gl.getContext().isContextLost()) return
        if (round < 3) setRound(round + 1)
        else setJourney({ world: 'failed', problem: 'The browser stopped the graphics card (WebGL context lost).' })
      }, 800)
    })
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        key={round}
        onCreated={watch}
        shadows={light ? false : 'percentage'}
        dpr={slow ? 1 : light ? [1, 1.4] : [1, 1.6]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 14, 34], fov: 45, near: 0.3, far: 900 }}
        eventSource={document.getElementById('root')}
        eventPrefix="client"
      >
        <fog attach="fog" args={['#5b7078', 38, 175]} />
        {/* On a slow device, draw fewer pixels to keep the movement smooth. */}
        <PerformanceMonitor onDecline={() => setSlow(true)} />
        <Ready />
        <Voyage light={light} />
        <Sea light={light} />
        <Part name="name and portrait">
          <PearlShell />
        </Part>
        <Part name="island">
          <Island />
        </Part>
        <Part name="keyboard">
          <Keyboard />
        </Part>
        <Part name="screens">
          <Screens />
        </Part>
        <Part name="shore">
          <Lighthouse />
          <Bottle />
          <Lamps light={light} />
          <Hills />
        </Part>
        <Part name="light">
          <Environment resolution={64} frames={1} environmentIntensity={0.55}>
            <color attach="background" args={['#1b4256']} />
            <Lightformer intensity={3} color="#ffd9b0" position={[-5, 3, 5]} scale={[7, 5, 1]} />
            <Lightformer intensity={2} color="#a9dcf0" position={[6, 5, 2]} rotation-y={-Math.PI / 2} scale={[8, 5, 1]} />
            <Lightformer intensity={1.4} color="#ff9d6b" position={[0, 0.5, -7]} scale={[14, 1.4, 1]} />
          </Environment>
          <Preload all />
        </Part>
      </Canvas>
    </div>
  )
}

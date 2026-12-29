import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, BackSide, Color, MathUtils, PlaneGeometry, Vector3 } from 'three'
import { Water } from 'three/examples/jsm/objects/Water.js'
import { reducedMotion } from '../lib/device'
import { hour } from './route'
import { glowTexture, waveNormals } from './textures'
import { voyage } from './position'

// Colors for dusk, deep night and sunrise.
const SKY = {
  top: ['#0b2142', '#040e1e', '#3f7ba6'],
  middle: ['#1d5a75', '#0b3049', '#f3b199'],
  horizon: ['#f0a070', '#1f6a84', '#ffdca6'],
  water: ['#06283a', '#021726', '#2c6d84'],
  fog: ['#5b7078', '#123f56', '#f7c4a0'],
  sun: ['#ffb27a', '#9fd3e6', '#fff0cf'],
}
const palette = Object.fromEntries(Object.entries(SKY).map(([name, list]) => [name, list.map((hex) => new Color(hex))]))

const blend = (target, name, time) => {
  const [dusk, night, dawn] = palette[name]
  return time < 1 ? target.lerpColors(dusk, night, time) : target.lerpColors(night, dawn, time - 1)
}

export default function Sea({ light }) {
  const { scene } = useThree()
  const sky = useRef(null)
  const stars = useRef(null)
  const sun = useRef(null)
  const halo = useRef(null)
  const still = useMemo(reducedMotion, [])

  const water = useMemo(() => {
    const mesh = new Water(new PlaneGeometry(900, 900), {
      textureWidth: light ? 256 : 640,
      textureHeight: light ? 256 : 640,
      waterNormals: waveNormals(),
      sunDirection: new Vector3(0.3, 0.25, -1).normalize(),
      sunColor: '#ffffff',
      waterColor: '#06283a',
      distortionScale: 1.7,
      fog: true,
    })
    mesh.rotation.x = -Math.PI / 2
    mesh.material.uniforms.size.value = 1.6
    return mesh
  }, [light])
  useEffect(
    () => () => {
      water.geometry.dispose()
      water.material.uniforms.normalSampler.value.dispose()
      water.material.dispose()
    },
    [water],
  )

  const glow = useMemo(glowTexture, [])
  const uniforms = useMemo(
    () => ({ top: { value: new Color() }, middle: { value: new Color() }, horizon: { value: new Color() } }),
    [],
  )
  const starPoints = useMemo(() => {
    const points = new Float32Array(1100 * 3)
    for (let i = 0; i < 1100; i++) {
      const around = Math.random() * Math.PI * 2
      const up = 0.06 + Math.random() ** 1.4 * 1.4
      points.set([Math.cos(around) * Math.cos(up) * 380, Math.sin(up) * 380, Math.sin(around) * Math.cos(up) * 380], i * 3)
    }
    return points
  }, [])

  useFrame(({ camera }, delta) => {
    const time = hour(voyage.at)
    blend(uniforms.top.value, 'top', time)
    blend(uniforms.middle.value, 'middle', time)
    blend(uniforms.horizon.value, 'horizon', time)
    if (scene.fog) blend(scene.fog.color, 'fog', time)
    blend(water.material.uniforms.waterColor.value, 'water', time)
    blend(water.material.uniforms.sunColor.value, 'sun', time).multiplyScalar(time > 1 ? 0.4 + (time - 1) * 0.5 : 0.4)

    if (!still) water.material.uniforms.time.value += Math.min(delta, 0.05) * 0.55
    water.position.set(0, 0, camera.position.z - 200)
    sky.current.position.copy(camera.position)
    stars.current.position.copy(camera.position)
    stars.current.material.opacity = time < 1 ? 0.35 + time * 0.65 : Math.max(0, 1 - (time - 1) * 1.6)

    // The sun climbs out of the sea at the end of the voyage.
    const rise = MathUtils.clamp(time - 1, 0, 1)
    const height = MathUtils.lerp(-34, 34, rise)
    sun.current.position.set(camera.position.x + 86, height, camera.position.z - 330)
    halo.current.position.copy(sun.current.position)
    halo.current.material.opacity = rise * 0.6
    sun.current.visible = halo.current.visible = rise > 0
  })

  return (
    <>
      <mesh ref={sky} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[395, 32, 24]} />
        <shaderMaterial
          side={BackSide}
          depthWrite={false}
          fog={false}
          uniforms={uniforms}
          vertexShader="varying vec3 way; void main(){ way = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"
          fragmentShader={`
            varying vec3 way; uniform vec3 top; uniform vec3 middle; uniform vec3 horizon;
            void main(){
              float h = max(way.y, 0.0);
              vec3 color = mix(horizon, middle, smoothstep(0.0, 0.16, h));
              color = mix(color, top, smoothstep(0.1, 0.62, h));
              gl_FragColor = vec4(color, 1.0);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }`}
        />
      </mesh>
      <points ref={stars} frustumCulled={false} renderOrder={-9}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPoints, 3]} />
        </bufferGeometry>
        <pointsMaterial map={glow} size={light ? 4 : 5.5} sizeAttenuation={false} transparent depthWrite={false} blending={AdditiveBlending} fog={false} color="#e6f4ff" />
      </points>
      <sprite ref={halo} scale={230}>
        <spriteMaterial map={glow} color="#ffd9a0" transparent depthWrite={false} blending={AdditiveBlending} fog={false} />
      </sprite>
      <mesh ref={sun}>
        <sphereGeometry args={[17, 40, 40]} />
        <meshBasicMaterial color="#fff3d8" fog={false} toneMapped={false} />
      </mesh>
      <primitive object={water} />
    </>
  )
}

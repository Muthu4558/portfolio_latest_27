import React from 'react'
import { profile } from '../data/portfolio'
import { hasWebGL } from '../lib/device'
import { useJourneyValue } from '../lib/journey'

const Hero = () => {
  const world = useJourneyValue('world')
  const letters = useJourneyValue('letters')
  const in3D = hasWebGL() && letters && world === 'ready'

  return (
    <section id="top" data-stop className="mb-[45svh] flex min-h-svh items-end pt-24 pb-5 lg:pb-14">
      <div className="wrap">
        <div data-panel className="panel max-w-2xl">
          {/* The name stands in the sea as 3D letters, so here it only shows until they are ready. */}
          <h1 className={in3D ? 'sr-only' : 'heading mb-4'}>
            {profile.firstName} {profile.lastName}
          </h1>
          <p className="text-2xl font-semibold tracking-tight md:text-3xl">
            {profile.role} at {profile.company}
          </p>
          <p className="mt-2 max-w-lg text-lg leading-relaxed">{profile.intro}</p>
          <div className="mt-6 flex flex-wrap gap-4 pb-2">
            <a href="#projects" className="key">
              See my work
            </a>
            <a href="#contact" className="key key-sea">
              Write to me
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero

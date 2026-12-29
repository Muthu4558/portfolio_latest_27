import React, { useRef } from 'react'
import { skillGroups } from '../data/portfolio'
import { setJourney, useJourneyValue } from '../lib/journey'
import Stop from './Stop'

const Skills = () => {
  const picked = useJourneyValue('key')
  const pointer = useRef('')

  // A mouse presses keys by hovering. Touch and keyboard press them with a tap or Enter.
  const press = (key) => ({
    'aria-pressed': picked === key,
    onPointerEnter: (event) => event.pointerType === 'mouse' && setJourney({ key }),
    onPointerLeave: (event) => event.pointerType === 'mouse' && setJourney({ key: null }),
    onPointerDown: (event) => (pointer.current = event.pointerType),
    onClick: () => {
      if (pointer.current !== 'mouse') setJourney({ key: picked === key ? null : key })
      pointer.current = ''
    },
  })

  return (
    <Stop id="skills" text="left" width="max-w-md">
      <h2 className="heading">Skills</h2>
      <p className="mt-3 text-lg leading-relaxed">Pick a skill and watch its key go down.</p>
      <div className="mt-6 space-y-5">
        {skillGroups.map(({ title, color, skills }) => (
          <div key={title}>
            <button type="button" {...press(title)} className="rounded text-xl font-semibold" style={{ color }}>
              {title}
            </button>
            <div className="mt-2 flex flex-wrap gap-2">
              {skills.map((skill) => {
                const down = picked === skill || picked === title
                return (
                  <button
                    key={skill}
                    type="button"
                    {...press(skill)}
                    className="rounded-lg px-3.5 py-2 font-medium text-navy transition-transform duration-100"
                    style={{
                      background: color,
                      boxShadow: down ? 'none' : `0 5px 0 color-mix(in srgb, ${color} 60%, #0a1d35)`,
                      transform: down ? 'translateY(5px)' : 'none',
                    }}
                  >
                    {skill}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </Stop>
  )
}

export default Skills

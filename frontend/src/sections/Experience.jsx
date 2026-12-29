import React from 'react'
import { experience } from '../data/portfolio'
import Stop from './Stop'

const Experience = () => {
  return (
    <Stop id="experience" text="right">
      <h2 className="heading">Experience</h2>
      <ol className="mt-7 space-y-8">
        {experience.map(({ title, place, period, points }) => (
          <li key={place} className="relative border-l-4 border-gold pl-6">
            <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
            <p className="mt-0.5 text-lg text-fog">{[place, period].filter(Boolean).join(', ')}</p>
            {points.length > 0 && (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-lg leading-relaxed marker:text-gold">
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </Stop>
  )
}

export default Experience

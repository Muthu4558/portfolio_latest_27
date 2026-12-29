import React from 'react'
import { about, profile } from '../data/portfolio'
import Stop from './Stop'

const About = () => {
  return (
    <Stop id="about" text="right">
      <div className="flex items-center gap-5">
        <img
          src={profile.photo}
          alt={`${profile.firstName} ${profile.lastName}`}
          width="112"
          height="112"
          className="size-20 shrink-0 rounded-full border-4 border-gold object-cover md:size-28"
        />
        <h2 className="heading text-[clamp(1.8rem,3.4vw,3rem)]">{about.title}</h2>
      </div>
      <div className="mt-6 space-y-4 text-lg leading-relaxed">
        {about.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5">
        {about.facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-fog">{label}</dt>
            <dd className="font-semibold md:text-lg">{value}</dd>
          </div>
        ))}
      </dl>
    </Stop>
  )
}

export default About

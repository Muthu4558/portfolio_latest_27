import React from 'react'
import { projects } from '../data/portfolio'
import { hasWebGL } from '../lib/device'
import Stop from './Stop'

const Projects = () => {
  return (
    <section id="projects" aria-label="Projects">
      {projects.map(({ name, url, image, kind, text }, i) => (
        <Stop key={url} as="article" text={i % 2 ? 'right' : 'left'} width="max-w-md">
          {i === 0 && <h2 className="mb-6 text-2xl font-semibold text-gold">Websites I’ve worked on</h2>}
          {!hasWebGL() && <img src={image} alt="" className="mb-6 rounded-xl" />}
          <h3 className="heading">{name}</h3>
          <p className="mt-1 text-lg text-fog">{kind}</p>
          <p className="mt-4 text-lg leading-relaxed">{text}</p>
          <a href={url} target="_blank" rel="noreferrer" className="key mt-7 mb-2">
            Visit {name}
          </a>
        </Stop>
      ))}
    </section>
  )
}

export default Projects

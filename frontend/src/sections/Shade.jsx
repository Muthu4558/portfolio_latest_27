import React from 'react'
import { projects } from '../data/portfolio'
import { useJourneyValue } from '../lib/journey'

const SIDES = ['', 'right', 'left', ...projects.map((_, i) => (i % 2 ? 'right' : 'left')), 'left', 'right', '', '']

// Darkens the sea behind the words so they are always easy to read.
const Shade = () => {
  const side = SIDES[useJourneyValue('stop')]
  const base = 'absolute inset-y-0 w-[56%] transition-opacity duration-700'
  return (
    <div className="pointer-events-none fixed inset-0 z-[1] hidden lg:block" aria-hidden="true">
      <div className={`${base} left-0 bg-linear-to-r from-deep/90 via-deep/65 to-transparent ${side === 'left' ? '' : 'opacity-0'}`} />
      <div className={`${base} right-0 bg-linear-to-l from-deep/90 via-deep/75 to-transparent ${side === 'right' ? '' : 'opacity-0'}`} />
    </div>
  )
}

export default Shade

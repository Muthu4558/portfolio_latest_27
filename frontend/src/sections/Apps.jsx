import React from 'react'
import { apps } from '../data/portfolio'
import Stop from './Stop'

const Apps = () => {
  return (
    <Stop id="apps" text="left" width="max-w-md">
      <h2 className="heading">Backends for apps on Google Play</h2>
      <p className="mt-4 text-lg leading-relaxed">I built the server side of these three Android apps.</p>
      <ul className="mt-6 space-y-3">
        {apps.map(({ name, url, image, text }) => (
          <li key={url}>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-4 rounded-2xl bg-sea p-3 pr-4 shadow-[0_5px_0_#0a2a3c] transition-transform hover:-translate-y-1 active:translate-y-1"
            >
              <img src={image} alt="" width="52" height="64" className="h-16 w-13 shrink-0 rounded-lg object-cover object-top" />
              <span className="min-w-0 flex-1">
                <span className="block text-lg leading-tight font-semibold">{name}</span>
                <span className="mt-1 block leading-snug text-mist">{text}</span>
              </span>
              <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-gold" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" />
              </svg>
              <span className="sr-only">Open on Google Play</span>
            </a>
          </li>
        ))}
      </ul>
    </Stop>
  )
}

export default Apps

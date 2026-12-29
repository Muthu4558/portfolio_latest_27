import React, { useRef } from 'react'
import { profile, projects } from '../data/portfolio'
import { useJourneyValue } from '../lib/journey'

const FIRST_PROJECT = 3
const APPS = FIRST_PROJECT + projects.length

const links = [
  { label: 'About', href: '#about', from: 1, to: 1 },
  { label: 'Skills', href: '#skills', from: 2, to: 2 },
  { label: 'Projects', href: '#projects', from: FIRST_PROJECT, to: APPS - 1 },
  { label: 'Apps', href: '#apps', from: APPS, to: APPS },
  { label: 'Experience', href: '#experience', from: APPS + 1, to: APPS + 1 },
]

const Navbar = () => {
  const stop = useJourneyValue('stop')
  const menu = useRef(null)
  const close = () => menu.current.close()

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-navy text-white shadow-[0_10px_30px_rgb(3_12_24/0.45)]">
      <nav aria-label="Main" className="wrap flex h-18 items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-3 rounded-xl">
          <img src={profile.photo} alt="" width="48" height="48" className="size-12 rounded-full border-2 border-gold object-cover" />
          <span className="leading-tight">
            <span className="block text-lg font-semibold tracking-tight">
              {profile.firstName} {profile.lastName}
            </span>
            <span className="block text-sm text-fog">{profile.role}</span>
          </span>
        </a>

        <div className="hidden items-center gap-4 lg:flex">
          <ul className="flex items-center">
            {links.map(({ label, href, from, to }) => (
              <li key={href}>
                <a href={href} className="roll rounded-xl font-medium" aria-current={stop >= from && stop <= to}>
                  <span>
                    <span>{label}</span>
                    <span aria-hidden="true">{label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <a href="#contact" className="key min-h-11 px-5 py-2 [box-shadow:0_4px_0_var(--edge)]">
            Hire me
          </a>
        </div>

        <button
          type="button"
          className="grid size-12 place-items-center rounded-xl bg-white/10 lg:hidden"
          aria-label="Open menu"
          onClick={() => menu.current.showModal()}
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h10" />
          </svg>
        </button>
      </nav>

      {/* The little boat shows how far along the voyage you are. */}
      <div data-progress className="relative h-1 bg-white/10" style={{ '--progress': 0 }} aria-hidden="true">
        <div className="h-full origin-left bg-gold" style={{ transform: 'scaleX(var(--progress))' }} />
        <svg viewBox="0 0 32 20" className="absolute -top-3 h-5 w-8" style={{ left: 'calc(var(--progress) * (100% - 2rem))' }}>
          <path d="M1 8l7 10h16l7-10-9 3-6-10-6 10z" fill="#f7f0e6" />
          <path d="M16 1l6 10h-6z" fill="#d9cdbb" />
        </svg>
      </div>

      <dialog
        ref={menu}
        aria-label="Menu"
        className="menu m-0 h-dvh max-h-none w-screen max-w-none bg-navy p-5 text-white backdrop:bg-deep"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between">
            <img src={profile.photo} alt="" width="56" height="56" className="size-14 rounded-full border-2 border-gold object-cover" />
            <button type="button" aria-label="Close menu" onClick={close} className="grid size-12 place-items-center rounded-xl bg-white/10">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <ul className="my-auto">
            {links.map(({ label, href }) => (
              <li key={href}>
                <a href={href} onClick={close} className="block rounded-lg py-2.5 text-4xl font-semibold tracking-tight">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <a href="#contact" onClick={close} className="key mb-3 text-lg">
            Hire me
          </a>
        </div>
      </dialog>
    </header>
  )
}

export default Navbar

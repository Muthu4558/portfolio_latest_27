import React, { useRef } from 'react'
import { apps, profile, projects } from '../data/portfolio'
import { reducedMotion } from '../lib/device'

const Column = ({ title, links }) => (
  <div>
    <h2 className="text-lg font-semibold text-gold">{title}</h2>
    <ul className="mt-3 space-y-1">
      {links.map(({ label, href }) => (
        <li key={href + label}>
          <a
            href={href}
            className="inline-block rounded py-1 underline-offset-4 hover:underline"
            {...(href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  </div>
)

const Footer = () => {
  const name = useRef(null)

  // The solid name turns to face the pointer.
  const tilt = (event) => {
    if (reducedMotion() || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    name.current.style.transform = `rotateY(${x * 26}deg) rotateX(${-y * 16}deg)`
  }

  const contact = [
    { label: 'Send a message', href: '#contact' },
    { label: 'Email me', href: `mailto:${profile.email}` },
    { label: 'LinkedIn', href: profile.linkedin },
    { label: 'GitHub', href: profile.github },
    { label: 'Resume', href: profile.resume },
  ].filter(({ href }) => href)

  return (
    <footer data-stop className="relative z-10 pt-[55svh] text-white" onPointerMove={tilt}>
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="-mb-px block h-14 w-full text-navy md:h-22" aria-hidden="true">
        <path fill="currentColor" d="M0 46C160 6 300 6 470 40s300 42 470 12 330-44 500 4v34H0z" />
      </svg>
      <div className="bg-navy pt-8 pb-7">
        <div className="wrap">
          <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1fr]">
            <div className="sm:col-span-2 lg:col-span-1">
              <img
                src={profile.photo}
                alt={`${profile.firstName} ${profile.lastName}`}
                width="96"
                height="96"
                loading="lazy"
                className="size-24 rounded-full border-4 border-gold object-cover"
              />
              <p className="mt-4 max-w-xs text-lg leading-relaxed">
                {profile.role} at {profile.company}, {profile.city}. {profile.intro}
              </p>
            </div>
            <Column
              title="Explore"
              links={[
                { label: 'About', href: '#about' },
                { label: 'Skills', href: '#skills' },
                { label: 'Projects', href: '#projects' },
                { label: 'Apps', href: '#apps' },
                { label: 'Experience', href: '#experience' },
              ]}
            />
            <Column title="Websites" links={projects.map(({ name: label, url: href }) => ({ label, href }))} />
            <Column title="Google Play" links={apps.map(({ name: label, url: href }) => ({ label, href }))} />
            <Column title="Contact" links={contact} />
          </div>

          <div className="mt-10 [perspective:900px]" aria-hidden="true">
            <p
              ref={name}
              className="solid-name text-center text-[min(11.6vw,10.6rem)] leading-[1.15] font-bold tracking-[-0.045em] transition-transform duration-200 ease-out select-none"
            >
              {profile.firstName}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-6">
            <p>
              © {new Date().getFullYear()} {profile.firstName} {profile.lastName}
            </p>
            <a href="#top" className="key key-sea min-h-11 px-5 py-2">
              Back to top
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer

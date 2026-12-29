import React, { useState } from 'react'
import { profile } from '../data/portfolio'
import { api } from '../lib/api'

// The sea from the portfolio, drawn as a light picture so this page opens instantly.
const Scene = () => (
  <svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b2142" />
        <stop offset="0.5" stopColor="#1d5a75" />
        <stop offset="1" stopColor="#f0a070" />
      </linearGradient>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1b4a5e" />
        <stop offset="1" stopColor="#061427" />
      </linearGradient>
      <linearGradient id="beam" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor="#ffe0a8" stopOpacity="0.75" />
        <stop offset="1" stopColor="#ffe0a8" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="glow">
        <stop offset="0" stopColor="#ffd594" stopOpacity="0.9" />
        <stop offset="1" stopColor="#ffd594" stopOpacity="0" />
      </radialGradient>
    </defs>
    <path fill="url(#sky)" d="M0 0h1200v600H0z" />
    <g fill="#e6f4ff">
      {[[90, 80], [210, 190], [330, 60], [450, 150], [560, 70], [700, 170], [790, 50], [1010, 90], [1120, 190], [150, 300], [610, 260], [1090, 320]].map(([x, y], i) => (
        <circle key={x} cx={x} cy={y} r={i % 3 ? 1.8 : 2.8} />
      ))}
    </g>
    <path fill="#2b5a6a" d="M0 600V500q90-70 190-30t170-25q90-40 170 40t170 115z" />
    <path fill="#234c5c" d="M760 600q60-90 170-80t130-50q80-20 140 30v100z" />
    <path fill="url(#water)" d="M0 595h1200v305H0z" />
    <g stroke="#f0a070" strokeWidth="3" strokeLinecap="round" opacity="0.4">
      <path d="M80 640h170M330 665h230M640 632h120M130 712h110M520 740h250M1010 690h140M260 800h190M860 820h200" />
    </g>
    <path fill="url(#beam)" d="M902 283L180 130v250z" />
    <g>
      <path fill="#5f726f" d="M770 650q20-62 90-58l110 2q70 6 96 56z" />
      <path fill="#f6efe4" d="M862 594l12-268h58l12 268z" />
      <path fill="#e9664f" d="M868 460h70l3 66h-76zM873 330h60l3 66h-66z" />
      <path fill="#1d3b4e" d="M860 316h86v14h-86z" />
      <path fill="#fff1cc" d="M878 262h50v54h-50z" />
      <path stroke="#1d3b4e" strokeWidth="4" d="M878 262v54M903 262v54M928 262v54" />
      <path fill="#e9664f" d="M866 264l37-40 37 40z" />
      <circle cx="903" cy="288" r="110" fill="url(#glow)" />
    </g>
    <g transform="translate(300 640)">
      <circle cx="28" cy="34" r="74" fill="url(#glow)" opacity="0.8" />
      <path fill="#f7f0e6" d="M0 40l34 52h112l34-52-50 16-40-66-40 66z" />
      <path fill="#d8cbb8" d="M90-10l40 66H90zM34 92l56-36 56 36z" />
      <circle cx="28" cy="34" r="8" fill="#ffe2b0" />
    </g>
  </svg>
)

const Login = ({ onLogin, reason }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState(reason)
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      onLogin(await api('/admin/login', { method: 'POST', body: { email, password } }))
    } catch (problem) {
      setError(problem.message)
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-svh bg-white lg:grid-cols-[minmax(0,1.25fr)_minmax(27rem,1fr)]">
      <div className="relative min-h-44 overflow-hidden bg-navy lg:min-h-full">
        <Scene />
      </div>

      <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
        <form onSubmit={submit} className="mx-auto w-full max-w-sm">
          <img src={profile.photo} alt="" width="72" height="72" className="size-18 rounded-full border-4 border-gold object-cover max-lg:-mt-20 max-lg:relative" />
          <h1 className="mt-6 text-4xl font-semibold tracking-tight">Welcome back, {profile.firstName}</h1>
          <p className="mt-2 text-lg text-slate">Log in to read your portfolio messages.</p>

          <label htmlFor="email" className="mt-9 mb-1.5 block font-medium">
            Email
          </label>
          <input id="email" type="email" autoComplete="username" className="field" value={email} onChange={(event) => setEmail(event.target.value)} required />

          <label htmlFor="password" className="mt-5 mb-1.5 block font-medium">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={visible ? 'text' : 'password'}
              autoComplete="current-password"
              className="field pr-20"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              type="button"
              aria-pressed={visible}
              aria-label="Show password"
              onClick={() => setVisible(!visible)}
              className="absolute inset-y-1.5 right-1.5 rounded-lg px-3.5 font-medium text-cobalt hover:bg-mist"
            >
              {visible ? 'Hide' : 'Show'}
            </button>
          </div>

          <p role="alert" className="mt-5 rounded-xl bg-[#ffebe6] px-4 py-3 font-medium text-[#8c1d12] empty:hidden">
            {error}
          </p>

          <button type="submit" disabled={busy} className="key mt-8 w-full">
            {busy ? 'Logging in' : 'Log in'}
          </button>
          <a href="/" className="mt-9 inline-block rounded font-medium text-cobalt underline underline-offset-4">
            Go to the website
          </a>
        </form>
      </div>
    </main>
  )
}

export default Login

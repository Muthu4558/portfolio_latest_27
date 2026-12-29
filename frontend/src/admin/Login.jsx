import React, { useState } from 'react'
import { api } from '../lib/api'

const Login = ({ onLogin, reason }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
    <main className="grid min-h-svh place-items-center bg-cobalt px-5">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-7 md:p-9">
        <h1 className="text-3xl font-semibold tracking-tight">Admin login</h1>
        <p className="mt-2 text-slate">Read the messages sent from your portfolio.</p>
        <label htmlFor="email" className="mt-7 mb-1.5 block font-medium">
          Email
        </label>
        <input id="email" type="email" autoComplete="username" className="field" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <label htmlFor="password" className="mt-5 mb-1.5 block font-medium">
          Password
        </label>
        <input id="password" type="password" autoComplete="current-password" className="field" value={password} onChange={(event) => setPassword(event.target.value)} required />
        <p role="alert" className="mt-4 font-medium text-[#8c1d12] empty:hidden">
          {error}
        </p>
        <button type="submit" disabled={busy} className="mt-6 w-full rounded-xl bg-navy py-3.5 font-semibold text-white transition-colors hover:bg-cobalt disabled:bg-slate">
          {busy ? 'Logging in' : 'Log in'}
        </button>
      </form>
    </main>
  )
}

export default Login

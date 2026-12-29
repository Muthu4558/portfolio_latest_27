import React, { useEffect, useState } from 'react'
import Inbox from './Inbox'
import Login from './Login'

const KEY = 'portfolio-admin'

const readSession = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY))
  } catch {
    return null
  }
}

const Admin = () => {
  // Kept for this tab only. Closing the tab logs you out.
  const [session, setSession] = useState(readSession)
  const [reason, setReason] = useState('')

  useEffect(() => {
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    document.head.append(robots)
    return () => robots.remove()
  }, [])

  useEffect(() => {
    if (!session) document.title = 'Admin login | Muthu Venkataraman'
  }, [session])

  const login = (next) => {
    sessionStorage.setItem(KEY, JSON.stringify(next))
    setReason('')
    setSession(next)
  }

  const logout = (message = '') => {
    sessionStorage.removeItem(KEY)
    setReason(message)
    setSession(null)
  }

  return session ? <Inbox session={session} onLogout={logout} /> : <Login onLogin={login} reason={reason} />
}

export default Admin

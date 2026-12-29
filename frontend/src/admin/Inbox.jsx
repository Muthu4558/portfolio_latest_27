import React, { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'

const TABS = [
  ['all', 'All'],
  ['new', 'New'],
  ['read', 'Read'],
  ['replied', 'Replied'],
]

const BADGES = {
  new: ['New', 'bg-gold text-navy'],
  read: ['Read', 'bg-mist text-navy'],
  replied: ['Replied', 'bg-mint text-navy'],
}

const EMPTY_TEXT = {
  all: 'No messages yet. When someone uses your contact form, it appears here.',
  new: 'No new messages.',
  read: 'No messages waiting for a reply.',
  replied: 'Messages you mark as replied appear here.',
}

const formatDate = (value) =>
  new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

const Badge = ({ status }) => (
  <span className={`shrink-0 rounded-md px-2 py-0.5 text-sm font-medium ${BADGES[status][1]}`}>{BADGES[status][0]}</span>
)

const Inbox = ({ session, onLogout }) => {
  const [data, setData] = useState(null)
  const [tab, setTab] = useState('all')
  const [typed, setTyped] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const latest = useRef(0)
  const logout = useRef(onLogout)
  logout.current = onLogout

  const request = useCallback(
    async (path, options) => {
      try {
        const result = await api(`/admin${path}`, { ...options, token: session.token })
        setError('')
        return { result }
      } catch (problem) {
        if (problem.status === 401) logout.current(problem.message)
        else setError(problem.message)
        return null
      }
    },
    [session.token],
  )

  const load = useCallback(async () => {
    const turn = ++latest.current
    const query = new URLSearchParams({ page, search })
    if (tab !== 'all') query.set('status', tab)
    const response = await request(`/messages?${query}`)
    // Ignore an old answer that arrives after a newer one.
    if (!response || turn !== latest.current) return
    if (page > response.result.pages) setPage(response.result.pages)
    else setData(response.result)
  }, [page, request, search, tab])

  useEffect(() => {
    load()
    const timer = setInterval(() => document.visibilityState === 'visible' && load(), 30000)
    return () => clearInterval(timer)
  }, [load])

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(typed.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [typed])

  const setStatus = async (message, status) => {
    const response = await request(`/messages/${message._id}`, { method: 'PATCH', body: { status } })
    if (!response) return
    setSelected((current) => (current?._id === message._id ? response.result.message : current))
    load()
  }

  const open = (message) => {
    setSelected(message)
    setConfirming(false)
    if (message.status === 'new') setStatus(message, 'read')
  }

  const remove = async () => {
    const response = await request(`/messages/${selected._id}`, { method: 'DELETE' })
    if (!response) return
    setSelected(null)
    setConfirming(false)
    load()
  }

  const replyLink = (message) =>
    `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.subject || 'Your message'}`)}`

  return (
    <div className="flex min-h-svh flex-col bg-mist">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-navy px-5 py-4 text-white md:px-8">
        <h1 className="text-2xl font-semibold tracking-tight">Messages</h1>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="text-fog">{session.email}</span>
          <a href="/" className="font-medium underline underline-offset-4">
            View website
          </a>
          <button type="button" onClick={() => onLogout()} className="font-medium underline underline-offset-4">
            Log out
          </button>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {TABS.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={tab === value}
                onClick={() => {
                  setTab(value)
                  setPage(1)
                }}
                className={`rounded-lg px-4 py-2 font-medium transition-colors ${
                  tab === value ? 'bg-navy text-white' : 'bg-white hover:bg-white/60'
                }`}
              >
                {label} {data && <span className="tabular-nums">({data.counts[value]})</span>}
              </button>
            ))}
          </div>
          <input
            type="search"
            aria-label="Search messages"
            placeholder="Search name, email or text"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            className="field max-w-xs"
          />
        </div>

        <p role="alert" className="mt-4 rounded-xl bg-white px-4 py-3 font-medium text-[#8c1d12] empty:hidden">
          {error}
        </p>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          <section aria-label="Message list" className={selected ? 'hidden lg:block' : ''}>
            {data?.messages.length === 0 && (
              <p className="rounded-2xl bg-white p-6 text-lg">
                {search ? `Nothing matches “${search}”.` : EMPTY_TEXT[tab]}
              </p>
            )}
            <ul className="overflow-hidden rounded-2xl bg-white">
              {data?.messages.map((message) => (
                <li key={message._id} className="border-b-2 border-mist last:border-0">
                  <button
                    type="button"
                    onClick={() => open(message)}
                    aria-current={selected?._id === message._id}
                    className={`block w-full px-5 py-4 text-left -outline-offset-4 ${
                      selected?._id === message._id ? 'bg-[#cfe3ea]' : 'hover:bg-[#f3f8fa]'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className={`truncate text-lg ${message.status === 'new' ? 'font-semibold' : 'font-medium'}`}>
                        {message.name}
                      </span>
                      <Badge status={message.status} />
                    </span>
                    <span className="mt-0.5 block truncate">{message.subject || message.message}</span>
                    <span className="mt-1 block text-sm text-slate">{formatDate(message.createdAt)}</span>
                  </button>
                </li>
              ))}
            </ul>
            {data?.pages > 1 && (
              <div className="mt-4 flex items-center justify-between">
                <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className="rounded-lg bg-white px-4 py-2 font-medium disabled:opacity-50">
                  Newer
                </button>
                <span>
                  Page {data.page} of {data.pages}
                </span>
                <button type="button" disabled={page >= data.pages} onClick={() => setPage(page + 1)} className="rounded-lg bg-white px-4 py-2 font-medium disabled:opacity-50">
                  Older
                </button>
              </div>
            )}
          </section>

          <section aria-label="Open message" className={selected ? '' : 'hidden lg:block'}>
            {selected ? (
              <article className="rounded-2xl bg-white p-6 md:p-8">
                <button type="button" onClick={() => setSelected(null)} className="mb-5 font-medium underline underline-offset-4 lg:hidden">
                  Back to messages
                </button>
                <div className="flex items-start justify-between gap-4">
                  <h2 className="min-w-0 text-2xl font-semibold tracking-tight break-words">{selected.subject || 'No subject'}</h2>
                  <Badge status={selected.status} />
                </div>
                <p className="mt-3 break-words">
                  <span className="font-semibold">{selected.name}</span>, {selected.email}
                </p>
                <p className="text-slate">{formatDate(selected.createdAt)}</p>
                <p className="mt-6 text-lg leading-relaxed break-words whitespace-pre-wrap">{selected.message}</p>
                <p className="mt-6 text-slate">
                  {selected.confirmationSent ? 'Confirmation email sent.' : 'Confirmation email was not sent.'}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={replyLink(selected)} className="rounded-xl bg-navy px-5 py-3 font-semibold text-white hover:bg-cobalt">
                    Reply by email
                  </a>
                  {selected.status !== 'replied' && (
                    <button type="button" onClick={() => setStatus(selected, 'replied')} className="rounded-xl border-2 border-navy px-5 py-2.5 font-semibold hover:bg-mist">
                      Mark as replied
                    </button>
                  )}
                  <button type="button" onClick={() => setStatus(selected, 'new')} className="rounded-xl border-2 border-navy px-5 py-2.5 font-semibold hover:bg-mist">
                    Mark as new
                  </button>
                  {confirming ? (
                    <span className="flex flex-wrap items-center gap-3">
                      <button type="button" onClick={remove} className="rounded-xl bg-[#8c1d12] px-5 py-3 font-semibold text-white">
                        Delete forever
                      </button>
                      <button type="button" onClick={() => setConfirming(false)} className="font-medium underline underline-offset-4">
                        Keep it
                      </button>
                    </span>
                  ) : (
                    <button type="button" onClick={() => setConfirming(true)} className="rounded-xl px-4 py-3 font-semibold text-[#8c1d12] hover:bg-[#fff3f0]">
                      Delete
                    </button>
                  )}
                </div>
              </article>
            ) : (
              <p className="rounded-2xl border-2 border-dashed border-[#9db7c3] p-8 text-center text-lg text-slate">
                Choose a message to read it.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

export default Inbox

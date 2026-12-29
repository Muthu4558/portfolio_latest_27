import React, { useCallback, useEffect, useRef, useState } from 'react'
import { profile } from '../data/portfolio'
import { api } from '../lib/api'

const FOLDERS = [
  { value: 'all', label: 'All messages', short: 'All', icon: 'M4 13h4l2 3h4l2-3h4M4 13l3-8h10l3 8v6H4z' },
  { value: 'new', label: 'New', short: 'New', icon: 'M4 6h16v12H4zM4 7l8 6 8-6' },
  { value: 'read', label: 'Waiting for reply', short: 'Waiting', icon: 'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18' },
  { value: 'replied', label: 'Replied', short: 'Replied', icon: 'M9 7L4 12l5 5M4 12h10a6 6 0 016 6v1' },
]

const STATUS = {
  new: ['New', 'bg-gold text-navy'],
  read: ['Waiting for reply', 'bg-mist text-navy'],
  replied: ['Replied', 'bg-[#c9f1e2] text-[#0b4a38]'],
}

const EMPTY = {
  all: ['No messages yet', 'When someone uses your contact form, it appears here.'],
  new: ['You’re all caught up', 'New messages from your contact form appear here.'],
  read: ['Nobody is waiting', 'Messages you’ve opened but not answered appear here.'],
  replied: ['No replies yet', 'Mark a message as replied and it moves here.'],
}

const COLORS = ['#ffd9a3', '#ffc7ba', '#b9ecd9', '#bcdcf0', '#dcd3f3', '#f3dfa0']

const DAY = 24 * 60 * 60 * 1000
const midnight = (value) => new Date(value).setHours(0, 0, 0, 0)
const daysAgo = (value) => Math.round((midnight(Date.now()) - midnight(value)) / DAY)

const dayName = (value) => {
  const days = daysAgo(value)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return days < 7 ? 'This week' : 'Earlier'
}

const shortDate = (value) => {
  const date = new Date(value)
  if (daysAgo(value) <= 1) return date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
  const year = date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric'
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year })
}

const fullDate = (value) =>
  new Date(value).toLocaleString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })

const Icon = ({ path, className = 'size-5' }) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
)

const Avatar = ({ name, className = 'size-11' }) => {
  const letters = name.split(' ').filter(Boolean)
  const initials = [letters[0], letters.length > 1 && letters.at(-1)].filter(Boolean).map((word) => [...word][0])
  const color = COLORS[[...name].reduce((sum, letter) => sum + letter.codePointAt(0), 0) % COLORS.length]
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-semibold text-navy uppercase ${className}`} style={{ background: color }} aria-hidden="true">
      {initials.join('')}
    </span>
  )
}

// A bottle on the water, like the one on the contact section.
const Bottle = () => (
  <svg viewBox="0 0 160 120" className="mx-auto h-28 w-38" aria-hidden="true">
    <g transform="rotate(24 80 60)">
      <path fill="#b98455" d="M73 6h14v13H73z" />
      <path fill="#7ccab6" d="M72 17h16v20c0 7 12 11 12 24v36H60V61c0-13 12-17 12-24z" />
      <path fill="#fff3dc" d="M70 58h20v32H70z" />
      <path fill="#e9664f" d="M68 71h24v5H68z" />
    </g>
    <path fill="#17608a" d="M8 92c18-9 30-9 48 0s30 9 48 0 30-9 48 0c-2 14-30 22-72 22S10 106 8 92z" />
  </svg>
)

const Placeholder = ({ title, text }) => (
  <div className="px-6 py-14 text-center">
    <Bottle />
    <p className="mt-5 text-xl font-semibold tracking-tight">{title}</p>
    <p className="mx-auto mt-1 max-w-72 text-balance text-slate">{text}</p>
  </div>
)

const Folder = ({ folder, count, active, onPick }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onPick}
    className={`flex shrink-0 items-center gap-2 rounded-xl px-2.5 py-2.5 font-medium transition-colors lg:w-full lg:gap-3 lg:px-3.5 lg:py-3 ${
      active ? 'bg-gold text-navy' : 'text-white hover:bg-white/10'
    }`}
  >
    <Icon path={folder.icon} className="hidden size-5 lg:block" />
    <span className="lg:hidden">{folder.short}</span>
    <span className="hidden lg:inline">{folder.label}</span>
    <span className={`tabular-nums lg:ml-auto ${active ? '' : 'text-fog'}`}>{count ?? ''}</span>
  </button>
)

const Row = ({ message, active, onOpen }) => {
  const fresh = message.status === 'new'
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-current={active}
      className={`flex w-full gap-3.5 rounded-2xl p-3.5 text-left -outline-offset-3 transition-colors ${active ? 'bg-[#cfe3ea]' : 'hover:bg-white'}`}
    >
      <Avatar name={message.name} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3">
          <span className={`truncate ${fresh ? 'font-semibold' : 'font-medium'}`}>{message.name}</span>
          <span className="shrink-0 text-sm text-slate">{shortDate(message.createdAt)}</span>
        </span>
        <span className="mt-0.5 flex items-center gap-3">
          <span className={`min-w-0 flex-1 truncate ${fresh ? 'font-semibold' : ''}`}>{message.subject || 'No subject'}</span>
          {fresh && (
            <span className="size-2.5 shrink-0 rounded-full bg-coral">
              <span className="sr-only">New</span>
            </span>
          )}
          {message.status === 'replied' && (
            <span className="text-[#0f7a5c]">
              <Icon path={FOLDERS[3].icon} className="size-4" />
              <span className="sr-only">Replied</span>
            </span>
          )}
        </span>
        <span className="mt-0.5 block truncate text-slate">{message.message}</span>
      </span>
    </button>
  )
}

const Loading = () => (
  <div role="status" className="space-y-2 motion-safe:animate-pulse">
    <span className="sr-only">Loading messages</span>
    {[0, 1, 2, 3, 4].map((row) => (
      <div key={row} className="flex gap-3.5 p-3.5" aria-hidden="true">
        <div className="size-11 rounded-full bg-[#cddde3]" />
        <div className="flex-1 space-y-2.5 pt-1">
          <div className="h-3.5 w-2/5 rounded bg-[#cddde3]" />
          <div className="h-3.5 w-4/5 rounded bg-[#cddde3]" />
        </div>
      </div>
    ))}
  </div>
)

const Inbox = ({ session, onLogout }) => {
  const [data, setData] = useState(null)
  const [folder, setFolder] = useState('all')
  const [typed, setTyped] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const latest = useRef(0)
  const reader = useRef(null)
  const confirm = useRef(null)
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
    if (folder !== 'all') query.set('status', folder)
    const response = await request(`/messages?${query}`)
    // Ignore an old answer that arrives after a newer one.
    if (!response || turn !== latest.current) return
    if (page > response.result.pages) setPage(response.result.pages)
    else setData(response.result)
  }, [folder, page, request, search])

  // Check for new messages every 30 seconds while this tab is open.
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

  // Show the number of new messages on the browser tab.
  const fresh = data?.counts.new ?? 0
  useEffect(() => {
    document.title = `${fresh ? `(${fresh}) ` : ''}Messages | ${profile.firstName} ${profile.lastName}`
  }, [fresh])

  const setStatus = async (message, status) => {
    const response = await request(`/messages/${message._id}`, { method: 'PATCH', body: { status } })
    if (!response) return
    setSelected((current) => (current?._id === message._id ? response.result.message : current))
    load()
  }

  const open = (message) => {
    setSelected(message)
    setCopied(false)
    reader.current?.scrollTo(0, 0)
    if (window.innerWidth < 1024) window.scrollTo(0, 0)
    if (message.status === 'new') setStatus(message, 'read')
  }

  const remove = async () => {
    confirm.current.close()
    const response = await request(`/messages/${selected._id}`, { method: 'DELETE' })
    if (!response) return
    setSelected(null)
    load()
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(selected.email)
      setCopied(true)
    } catch {
      setError('The email address could not be copied. Select it and copy it yourself.')
    }
  }

  const pickFolder = (value) => {
    setFolder(value)
    setPage(1)
    setSelected(null)
  }

  const replyLink = (message) =>
    `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.subject || 'Your message'}`)}`

  const current = FOLDERS.find(({ value }) => value === folder)
  const quiet = 'inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-medium transition-colors hover:bg-mist'

  // Newest first, with a heading for each group of days
  const groups = []
  data?.messages.forEach((message) => {
    const name = dayName(message.createdAt)
    if (groups.at(-1)?.name !== name) groups.push({ name, messages: [] })
    groups.at(-1).messages.push(message)
  })

  return (
    <div className="min-h-svh bg-mist lg:grid lg:h-svh lg:grid-cols-[16.5rem_minmax(19rem,25rem)_minmax(0,1fr)] lg:overflow-hidden">
      {/* Folders */}
      <header className={`flex-col bg-navy text-white lg:flex lg:p-5 ${selected ? 'hidden' : 'flex'}`}>
        <div className="flex items-center gap-3 px-4 pt-4 lg:p-0">
          <img src={profile.photo} alt="" width="48" height="48" className="size-12 rounded-full border-2 border-gold object-cover" />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-lg font-semibold tracking-tight">{profile.firstName}’s inbox</p>
            <p className="truncate text-sm text-fog">{session.email}</p>
          </div>
          <button type="button" onClick={() => onLogout()} className="min-h-11 rounded-xl px-3 font-medium hover:bg-white/10 lg:hidden">
            Log out
          </button>
        </div>
        <nav aria-label="Folders" className="flex justify-between gap-0.5 overflow-x-auto px-2 py-3 sm:justify-start lg:mt-7 lg:block lg:space-y-1 lg:overflow-visible lg:p-0">
          {FOLDERS.map((item) => (
            <Folder key={item.value} folder={item} count={data?.counts[item.value]} active={folder === item.value} onPick={() => pickFolder(item.value)} />
          ))}
        </nav>
        <div className="mt-auto hidden space-y-1 border-t border-white/15 pt-4 lg:block">
          <a href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-medium hover:bg-white/10">
            <Icon path="M7 17L17 7M9 7h8v8" />
            View website
          </a>
          <button type="button" onClick={() => onLogout()} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 font-medium hover:bg-white/10">
            <Icon path="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h9" />
            Log out
          </button>
        </div>
      </header>

      {/* Message list */}
      <section aria-label="Message list" className={`min-h-0 flex-col lg:flex ${selected ? 'hidden' : 'flex'}`}>
        <div className="px-4 pt-6 pb-3">
          <h1 className="px-1 text-2xl font-semibold tracking-tight">{current.label}</h1>
          <div className="relative mt-4">
            <Icon path="M11 4a7 7 0 100 14 7 7 0 000-14M20 20l-4-4" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-slate" />
            <input type="search" aria-label="Search messages" placeholder="Search messages" value={typed} onChange={(event) => setTyped(event.target.value)} className="field pl-11" />
          </div>
        </div>

        <div className="min-h-0 flex-1 px-2 pb-5 lg:overflow-y-auto">
          {error && (
            <div role="alert" className="mx-2 mb-3 rounded-xl bg-[#ffebe6] px-4 py-3 text-[#8c1d12]">
              <p className="font-medium">{error}</p>
              <button type="button" onClick={load} className="mt-1 font-semibold underline underline-offset-4">
                Load again
              </button>
            </div>
          )}
          {!data && !error && <Loading />}
          {data?.messages.length === 0 &&
            (search ? (
              <Placeholder title="No matches" text={`Nothing here contains “${search}”.`} />
            ) : (
              <Placeholder title={EMPTY[folder][0]} text={EMPTY[folder][1]} />
            ))}

          {groups.map(({ name, messages }) => (
            <div key={name}>
              <h2 className="px-3.5 pt-4 pb-1.5 text-sm font-semibold text-slate">{name}</h2>
              <ul className="space-y-0.5">
                {messages.map((message) => (
                  <li key={message._id}>
                    <Row message={message} active={selected?._id === message._id} onOpen={() => open(message)} />
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {data?.pages > 1 && (
            <div className="mt-5 flex items-center justify-between px-2">
              <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className="min-h-11 rounded-xl bg-white px-4 font-medium disabled:opacity-45">
                Newer
              </button>
              <span className="text-slate">
                Page {data.page} of {data.pages}
              </span>
              <button type="button" disabled={page >= data.pages} onClick={() => setPage(page + 1)} className="min-h-11 rounded-xl bg-white px-4 font-medium disabled:opacity-45">
                Older
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Open message */}
      <section ref={reader} aria-label="Open message" className={`min-h-svh bg-white lg:block lg:min-h-0 lg:overflow-y-auto ${selected ? '' : 'hidden'}`}>
        {selected ? (
          <article className="mx-auto max-w-3xl px-5 pb-10 lg:px-10">
            <div className="sticky top-0 -mx-2 flex flex-wrap items-center gap-1 bg-white py-3 lg:py-5">
              <button type="button" onClick={() => setSelected(null)} className={`${quiet} lg:hidden`}>
                <Icon path="M15 5l-7 7 7 7" />
                Back
              </button>
              {selected.status !== 'replied' && (
                <button type="button" onClick={() => setStatus(selected, 'replied')} className={quiet}>
                  <Icon path="M5 12l5 5 9-10" />
                  Mark as replied
                </button>
              )}
              <button type="button" onClick={() => setStatus(selected, 'new')} className={`${quiet} max-sm:hidden`}>
                <Icon path={FOLDERS[1].icon} />
                Mark as new
              </button>
              <button type="button" onClick={() => confirm.current.showModal()} className={`${quiet} ml-auto text-[#8c1d12] hover:bg-[#ffebe6]`}>
                <Icon path="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
                Delete
              </button>
            </div>

            <span className={`mt-3 inline-block rounded-lg px-3 py-1 font-medium ${STATUS[selected.status][1]}`}>{STATUS[selected.status][0]}</span>
            <h2 className="mt-3 text-3xl leading-tight font-semibold tracking-tight break-words lg:text-4xl">{selected.subject || 'No subject'}</h2>

            <div className="mt-7 flex items-center gap-4 border-b-2 border-mist pb-7">
              <Avatar name={selected.name} className="size-14 text-lg" />
              <div className="min-w-0">
                <p className="text-lg font-semibold break-words">{selected.name}</p>
                <p className="flex flex-wrap items-center gap-x-3">
                  <span className="break-all">{selected.email}</span>
                  <button type="button" onClick={copyEmail} className="rounded font-medium text-cobalt underline underline-offset-4">
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </p>
                <p className="text-slate">{fullDate(selected.createdAt)}</p>
              </div>
            </div>

            <p className="mt-8 text-lg leading-relaxed break-words whitespace-pre-wrap">{selected.message}</p>

            <a href={replyLink(selected)} className="key mt-10 gap-2.5">
              <Icon path={FOLDERS[3].icon} />
              Reply to {selected.name.split(' ')[0]}
            </a>
            <p className="mt-8 text-slate">
              {selected.confirmationSent
                ? `A confirmation email was sent to ${selected.email}.`
                : 'The confirmation email was not sent. Check the email settings in your backend .env file.'}
            </p>
          </article>
        ) : (
          <div className="grid h-full place-items-center">
            <Placeholder title="Choose a message" text="Pick one from the list to read it here." />
          </div>
        )}
      </section>

      <dialog ref={confirm} aria-labelledby="delete-title" className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-3xl p-7 text-navy backdrop:bg-deep/60">
        <h2 id="delete-title" className="text-2xl font-semibold tracking-tight">
          Delete this message?
        </h2>
        <p className="mt-2 text-lg">
          The message from {selected?.name} will be gone for good.
        </p>
        <div className="mt-7 flex justify-end gap-2">
          <button type="button" onClick={() => confirm.current.close()} className={quiet}>
            Keep it
          </button>
          <button type="button" onClick={remove} className="min-h-11 rounded-xl bg-[#a3271a] px-5 font-semibold text-white hover:bg-[#8c1d12]">
            Delete message
          </button>
        </div>
      </dialog>
    </div>
  )
}

export default Inbox

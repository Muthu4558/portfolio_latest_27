import React, { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'
import { setJourney, useJourneyValue } from '../lib/journey'

const EMPTY = { name: '', email: '', subject: '', message: '', website: '' }

const Field = ({ id, label, error, as: Input = 'input', ...props }) => (
  <div>
    <label htmlFor={id} className="mb-1 block font-medium">
      {label}
    </label>
    <Input id={id} name={id} className="field" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...props} />
    {error && (
      <p id={`${id}-error`} className="mt-1 font-medium text-[#8c1d12]">
        {error}
      </p>
    )}
  </div>
)

const Contact = () => {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState(null)
  const sending = useJourneyValue('delivery') === 'sending'
  const form = useRef(null)
  const status = useRef(null)

  // On small screens the result can land below the fold, so bring it into view.
  useEffect(() => {
    if (notice?.ok) status.current?.scrollIntoView({ block: 'nearest' })
  }, [notice])

  // After the bottle has sailed away, a new one floats in.
  useEffect(() => {
    if (!notice?.ok) return
    const timer = setTimeout(() => setJourney({ delivery: 'idle' }), 7000)
    return () => clearTimeout(timer)
  }, [notice])

  const change = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: target.value }))
    setErrors((current) => ({ ...current, [target.name]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    if (sending) return
    setNotice(null)
    setErrors({})
    setJourney({ delivery: 'sending' })

    try {
      const { emailSent } = await api('/contact', { method: 'POST', body: values })
      setJourney({ delivery: 'stored' })
      setNotice({
        ok: true,
        title: 'Message sent',
        text: emailSent
          ? `I’ve sent a confirmation to ${values.email}. If you can’t see it, check your spam folder.`
          : `Your message has reached me. I’ll reply to ${values.email}.`,
      })
      setValues(EMPTY)
    } catch (error) {
      setJourney({ delivery: 'failed' })
      const fields = error.fields ?? {}
      setErrors(fields)
      setNotice({ ok: false, title: 'Message not sent', text: error.message })
      const first = Object.keys(fields)[0]
      if (first) form.current?.elements[first]?.focus()
    }
  }

  return (
    <section id="contact" data-stop className="mb-[30svh] flex min-h-svh items-end pt-[46svh] pb-5 lg:items-center lg:pt-24 lg:pb-8">
      <div className="wrap">
        <div data-panel className="panel max-w-xl max-lg:max-w-none max-lg:bg-transparent max-lg:p-0 lg:[--lean:5deg]">
          <form ref={form} onSubmit={submit} noValidate className="grid gap-4 rounded-3xl bg-mist p-5 text-navy shadow-[0_12px_0_#8fa9b5,0_30px_50px_rgb(3_12_24/0.4)] md:p-8">
            <div>
              <h2 className="heading text-[clamp(1.9rem,3vw,2.6rem)]">Send me a message</h2>
              <p className="mt-2 text-lg">It goes out in the bottle, and a confirmation comes back to your email.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="name" label="Your name" autoComplete="name" value={values.name} onChange={change} error={errors.name} maxLength={80} required />
              <Field id="email" label="Your email" type="email" autoComplete="email" value={values.email} onChange={change} error={errors.email} maxLength={160} required />
            </div>
            <Field id="subject" label="Subject (optional)" value={values.subject} onChange={change} error={errors.subject} maxLength={120} />
            <Field id="message" label="Message" as="textarea" rows={4} value={values.message} onChange={change} error={errors.message} maxLength={3000} required />

            {/* Hidden from people. Bots fill it in and the server ignores them. */}
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={change} />
            </div>

            <button type="submit" disabled={sending} className="key mb-2 justify-self-start px-8">
              {sending ? 'Sending message' : 'Send message'}
            </button>

            <div role="status" ref={status} className="scroll-mb-8 empty:hidden">
              {notice && (
                <div className={`rounded-xl px-5 py-4 ${notice.ok ? 'bg-navy text-white' : 'bg-white text-[#8c1d12]'}`}>
                  <p className="text-lg font-semibold">{notice.title}</p>
                  <p className="mt-0.5">{notice.text}</p>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}

export default Contact

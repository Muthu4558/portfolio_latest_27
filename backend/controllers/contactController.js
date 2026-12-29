import Contact from '../models/Contact.js'
import { sendContactEmails } from '../utils/emails.js'

const EMAIL = /^[^\s@<>(),;:"[\]\\]+@[^\s@<>(),;:"[\]\\]+\.[^\s@<>(),;:"[\]\\]{2,}$/

const clean = (value) => (typeof value === 'string' ? value.trim() : '')
const oneLine = (value) => clean(value).replace(/\s+/g, ' ')

function validate({ name, email, subject, message }) {
  const errors = {}
  if (name.length < 2) errors.name = 'Enter your name.'
  else if (name.length > 80) errors.name = 'Keep your name under 80 characters.'
  else if (/https?:|www\.|[<>]/i.test(name)) errors.name = 'Enter your name without links.'

  if (!EMAIL.test(email) || email.length > 160) errors.email = 'Enter an email address like name@example.com.'
  if (subject.length > 120) errors.subject = 'Keep the subject under 120 characters.'

  if (message.length < 10) errors.message = 'Write at least 10 characters.'
  else if (message.length > 3000) errors.message = 'Keep the message under 3000 characters.'
  return errors
}

// POST /api/contact
export async function createContact(req, res) {
  const body = req.body ?? {}

  // "website" is a hidden field. People never see it, but bots fill it in.
  if (clean(body.website)) return res.status(201).json({ message: 'Message sent.', emailSent: true })

  const data = {
    name: oneLine(body.name),
    email: oneLine(body.email).toLowerCase(),
    subject: oneLine(body.subject),
    message: clean(body.message),
  }
  const errors = validate(data)
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Check the highlighted fields.', errors })
  }

  const contact = await Contact.create(data)

  const emailSent = await sendContactEmails(data)
  if (emailSent) await Contact.updateOne({ _id: contact._id }, { confirmationSent: true })

  res.status(201).json({ message: 'Message sent.', emailSent })
}

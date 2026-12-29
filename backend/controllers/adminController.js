import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import Admin from '../models/Admin.js'
import Contact from '../models/Contact.js'
import { config } from '../config/env.js'

const STATUSES = ['new', 'read', 'replied']
const PAGE_SIZE = 20

const text = (value) => (typeof value === 'string' ? value.trim() : '')
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Used when the email is unknown, so both kinds of failed login take the same time.
const dummyHash = await Admin.hashPassword('not-a-real-password')
const dummyAdmin = new Admin({ email: 'nobody@example.com', passwordHash: dummyHash })

// POST /api/admin/login
export async function login(req, res) {
  const email = text(req.body?.email).toLowerCase()
  const password = typeof req.body?.password === 'string' ? req.body.password : ''

  const admin = email ? await Admin.findOne({ email }).select('+passwordHash') : null
  const matches = await (admin ?? dummyAdmin).checkPassword(password)
  if (!admin || !matches) return res.status(401).json({ message: 'The email or password is wrong.' })

  const token = jwt.sign({}, config.jwtSecret, { subject: admin.id, expiresIn: '12h' })
  res.json({ token, email: admin.email })
}

// GET /api/admin/messages?status=new&search=arun&page=1
export async function listMessages(req, res) {
  const filter = {}
  const status = text(req.query.status)
  if (STATUSES.includes(status)) filter.status = status

  const search = text(req.query.search).slice(0, 100)
  if (search) {
    const match = new RegExp(escapeRegex(search), 'i')
    filter.$or = [{ name: match }, { email: match }, { subject: match }, { message: match }]
  }

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)

  const [messages, total, all, ...counts] = await Promise.all([
    Contact.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    Contact.countDocuments(filter),
    Contact.countDocuments({}),
    ...STATUSES.map((value) => Contact.countDocuments({ status: value })),
  ])

  res.json({
    messages,
    page,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    counts: { all, new: counts[0], read: counts[1], replied: counts[2] },
  })
}

// PATCH /api/admin/messages/:id   { "status": "read" }
export async function updateMessage(req, res) {
  const status = text(req.body?.status)
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Choose new, read or replied.' })
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Message not found.' })

  const message = await Contact.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after' }).lean()
  if (!message) return res.status(404).json({ message: 'Message not found.' })
  res.json({ message })
}

// DELETE /api/admin/messages/:id
export async function deleteMessage(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Message not found.' })
  const message = await Contact.findByIdAndDelete(req.params.id)
  if (!message) return res.status(404).json({ message: 'Message not found.' })
  res.status(204).end()
}

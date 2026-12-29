import jwt from 'jsonwebtoken'
import Admin from '../models/Admin.js'
import { config } from '../config/env.js'

export async function requireAdmin(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ')
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ message: 'Log in to continue.' })

  let payload
  try {
    payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] })
  } catch {
    return res.status(401).json({ message: 'Your session has ended. Log in again.' })
  }

  const admin = await Admin.findById(payload.sub)
  if (!admin) return res.status(401).json({ message: 'Your session has ended. Log in again.' })

  req.admin = admin
  next()
}

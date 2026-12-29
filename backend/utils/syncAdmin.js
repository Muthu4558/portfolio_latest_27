import Admin from '../models/Admin.js'
import { config } from '../config/env.js'

// Keeps the admin login equal to ADMIN_EMAIL and ADMIN_PASSWORD in .env.
// To change the password, edit .env and restart the server.
export async function syncAdmin() {
  const { email, password } = config.admin
  const admin = await Admin.findOne({ email }).select('+passwordHash')

  if (admin && (await admin.checkPassword(password))) return

  const passwordHash = await Admin.hashPassword(password)
  await Admin.deleteMany({ email: { $ne: email } })
  await Admin.updateOne({ email }, { $set: { passwordHash } }, { upsert: true })
  console.log(`Admin account saved for ${email}`)
}

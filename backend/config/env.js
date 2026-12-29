import 'dotenv/config'

const env = process.env

const required = ['MONGO_URI', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD']
const missing = required.filter((key) => !env[key])
if (missing.length) {
  console.error(`Missing in .env: ${missing.join(', ')}. See .env.example.`)
  process.exit(1)
}
if (env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be at least 32 characters.')
  process.exit(1)
}
if (env.ADMIN_PASSWORD.length < 10) {
  console.error('ADMIN_PASSWORD must be at least 10 characters.')
  process.exit(1)
}

export const config = {
  port: Number(env.PORT) || 8000,
  mongoUri: env.MONGO_URI,
  clientUrls: (env.CLIENT_URL || 'http://localhost:5173').split(',').map((url) => url.trim()),
  trustProxy: Number(env.TRUST_PROXY) || 0,
  jwtSecret: env.JWT_SECRET,
  admin: { email: env.ADMIN_EMAIL.trim().toLowerCase(), password: env.ADMIN_PASSWORD },
  mail: {
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT) || 465,
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
    fromName: env.MAIL_FROM_NAME || 'Muthu Venkataraman',
    owner: env.OWNER_EMAIL || env.SMTP_USER,
  },
}

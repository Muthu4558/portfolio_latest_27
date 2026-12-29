import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { connectDB } from './config/db.js'
import { config } from './config/env.js'
import { checkMailer } from './config/mailer.js'
import { errorHandler, notFound } from './middleware/errors.js'
import adminRoutes from './routes/adminRoutes.js'
import contactRoutes from './routes/contactRoutes.js'
import { syncAdmin } from './utils/syncAdmin.js'

const app = express()

app.set('trust proxy', config.trustProxy)
app.use(helmet())
app.use(cors({ origin: config.clientUrls }))
app.use(express.json({ limit: '20kb' }))

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/contact', contactRoutes)
app.use('/api/admin', adminRoutes)

app.use(notFound)
app.use(errorHandler)

try {
  await connectDB()
  await syncAdmin()
} catch (error) {
  console.error(`Could not start: ${error.message}`)
  process.exit(1)
}

app.listen(config.port, () => console.log(`API running on http://localhost:${config.port}`))
checkMailer()

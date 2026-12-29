import nodemailer from 'nodemailer'
import { config } from './env.js'

const { host, port, user, pass } = config.mail

export const mailReady = Boolean(host && user && pass)

export const transporter = mailReady
  ? nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    })
  : null

// Tells you at startup if the email settings are wrong, instead of on the first message.
export async function checkMailer() {
  if (!mailReady) {
    console.warn('Email is off: fill in SMTP_USER and SMTP_PASS in .env to turn it on.')
    return
  }
  try {
    await transporter.verify()
    console.log('Email is ready')
  } catch (error) {
    console.warn(`Email login failed: ${error.message}`)
  }
}

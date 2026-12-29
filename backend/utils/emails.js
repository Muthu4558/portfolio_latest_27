import { mailReady, transporter } from '../config/mailer.js'
import { config } from '../config/env.js'

const { fromName, user, owner } = config.mail

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const layout = (content) => `
<div style="background:#e6eff2;padding:32px 16px;font-family:Poppins,'Segoe UI',Arial,sans-serif;color:#0a1d35">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden">
    <div style="background:#0a1d35;color:#ffffff;padding:22px 28px;font-size:18px;font-weight:600">${escapeHtml(fromName)}</div>
    <div style="padding:28px;font-size:15px;line-height:1.65">${content}</div>
  </div>
</div>`

// Goes to the person who filled in the form.
// It does not repeat their message, so nobody can use the form to send spam to someone else.
function confirmationEmail({ name, email }) {
  return {
    from: { name: fromName, address: user },
    to: email,
    replyTo: owner,
    subject: 'I got your message',
    text: `Hi ${name},\n\nThanks for writing to me through my portfolio. Your message has reached me and I will reply to this address soon.\n\n${fromName}\nSoftware Engineer, AVG Primetech\n\nIf you did not send this, you can ignore this email.`,
    html: layout(`
      <p style="margin:0 0 14px">Hi ${escapeHtml(name)},</p>
      <p style="margin:0 0 14px">Thanks for writing to me through my portfolio. Your message has reached me and I will reply to this address soon.</p>
      <p style="margin:0 0 22px">${escapeHtml(fromName)}<br>Software Engineer, AVG Primetech</p>
      <p style="margin:0;font-size:13px;color:#48616f">If you did not send this, you can ignore this email.</p>`),
  }
}

// Goes to you. Pressing Reply answers the visitor directly.
function alertEmail({ name, email, subject, message }) {
  return {
    from: { name: `${fromName} portfolio`, address: user },
    to: owner,
    replyTo: { name, address: email },
    subject: `Portfolio message from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || '-'}\n\n${message}`,
    html: layout(`
      <p style="margin:0 0 6px"><b>Name:</b> ${escapeHtml(name)}</p>
      <p style="margin:0 0 6px"><b>Email:</b> ${escapeHtml(email)}</p>
      <p style="margin:0 0 18px"><b>Subject:</b> ${escapeHtml(subject || '-')}</p>
      <div style="white-space:pre-wrap;background:#e6eff2;border-radius:10px;padding:16px">${escapeHtml(message)}</div>`),
  }
}

// Returns true when the visitor's confirmation was sent. Never throws:
// the message is already saved, so an email problem must not fail the request.
export async function sendContactEmails(contact) {
  if (!mailReady) return false

  const [confirmation, alert] = await Promise.allSettled([
    transporter.sendMail(confirmationEmail(contact)),
    transporter.sendMail(alertEmail(contact)),
  ])
  if (confirmation.status === 'rejected') console.error('Confirmation email failed:', confirmation.reason.message)
  if (alert.status === 'rejected') console.error('Alert email failed:', alert.reason.message)

  return confirmation.status === 'fulfilled'
}

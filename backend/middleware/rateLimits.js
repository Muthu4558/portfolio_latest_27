import { rateLimit } from 'express-rate-limit'

const limiter = (minutes, limit, message, options) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message },
    ...options,
  })

// Only messages that are saved count, so a typing mistake never locks anyone out.
export const contactLimiter = limiter(
  15,
  5,
  'You have sent several messages already. Try again in 15 minutes.',
  { skipFailedRequests: true },
)

// Only failed logins count.
export const loginLimiter = limiter(15, 10, 'Too many login attempts. Try again in 15 minutes.', {
  skipSuccessfulRequests: true,
})

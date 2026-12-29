import { Router } from 'express'
import { deleteMessage, listMessages, login, updateMessage } from '../controllers/adminController.js'
import { loginLimiter } from '../middleware/rateLimits.js'
import { requireAdmin } from '../middleware/requireAdmin.js'

const router = Router()

router.post('/login', loginLimiter, login)

// Everything below needs a logged-in admin.
router.use(requireAdmin)
router.get('/messages', listMessages)
router.patch('/messages/:id', updateMessage)
router.delete('/messages/:id', deleteMessage)

export default router

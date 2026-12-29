import mongoose from 'mongoose'

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    subject: { type: String, trim: true, maxlength: 120, default: '' },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: { type: String, enum: ['new', 'read', 'replied'], default: 'new' },
    // Did the visitor's confirmation email go out?
    confirmationSent: { type: Boolean, default: false },
  },
  { timestamps: true },
)

contactSchema.index({ status: 1, createdAt: -1 })
contactSchema.index({ createdAt: -1 })

export default mongoose.model('Contact', contactSchema)

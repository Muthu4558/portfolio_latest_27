import mongoose from 'mongoose'
import { config } from './env.js'

export async function connectDB() {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 })
  console.log(`MongoDB connected: ${mongoose.connection.name}`)
}

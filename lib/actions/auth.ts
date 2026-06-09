'use server'

import bcrypt from 'bcryptjs'
import { z } from 'zod'
import connectDB from '@/lib/db'
import { User } from '@/models/User'
import { signIn } from '@/auth'
import { AuthError } from 'next-auth'

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
})

export async function registerUser(formData: FormData) {
  const parsed = registerSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!parsed.success) {
    return { error: 'Invalid input. Please check your details.' }
  }

  const { name, email, password } = parsed.data

  await connectDB()

  const existing = await User.findOne({ email })
  if (existing) return { error: 'An account with this email already exists.' }

  const passwordHash = await bcrypt.hash(password, 12)
  await User.create({ name, email, passwordHash })

  try {
    await signIn('credentials', { email, password, redirectTo: '/dashboard' })
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: 'Registration succeeded but login failed. Please sign in.' }
    }
    throw error
  }
}

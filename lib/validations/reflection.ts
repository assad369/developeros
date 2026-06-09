import { z } from 'zod'

export const dailyReflectionSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  accomplishments: z.string().max(3000).default(''),
  learned: z.string().max(3000).default(''),
  wentWell: z.string().max(2000).default(''),
  challenges: z.string().max(2000).default(''),
  improvements: z.string().max(2000).default(''),
  mood: z.number().min(1).max(10).default(5),
  energy: z.number().min(1).max(10).default(5),
  focus: z.number().min(1).max(10).default(5),
  motivation: z.number().min(1).max(10).default(5),
})

export const weeklyReviewSchema = z.object({
  weekStart: z.string().min(1, 'Week start date is required'),
  achievement: z.string().max(2000).default(''),
  challenge: z.string().max(2000).default(''),
  lessons: z.string().max(2000).default(''),
  productivityScore: z.number().min(1).max(10).default(5),
  nextWeekPriorities: z.array(z.string().max(200)).default([]),
})

export type DailyReflectionInput = z.input<typeof dailyReflectionSchema>
export type WeeklyReviewInput = z.input<typeof weeklyReviewSchema>

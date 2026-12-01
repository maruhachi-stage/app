import { z } from 'zod'

export const staffScreenSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  size: z.enum(['large', 'medium', 'small']),
  totalSeats: z.number().int(),
  seatCount: z.number().int(),
  layoutId: z.number().int().nullable(),
  layoutVersion: z.number().int().nullable(),
  aspectRatio: z.string().nullable(),
})
export const staffOverviewSchema = z.object({
  screens: z.object({
    total: z.number().int(),
    seats: z.number().int(),
    items: z.array(staffScreenSchema),
  }),
})
export type StaffScreenDTO = z.infer<typeof staffScreenSchema>
export type StaffOverviewDTO = z.infer<typeof staffOverviewSchema>

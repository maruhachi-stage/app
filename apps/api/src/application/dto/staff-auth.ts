import { z } from 'zod'

export const staffLoginRequestSchema = z.object({
  userId: z.string().min(3).max(80),
  password: z.string().min(8).max(200),
})

export const staffVerifyOtpRequestSchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'OTP must be 6 digits'),
})

export const staffChangePasswordRequestSchema = z.object({
  currentPassword: z.string().min(8).max(200),
  newPassword: z.string().min(12).max(200),
})

export const staffCreateAccountRequestSchema = z.object({
  userId: z.string().min(3).max(80),
  displayName: z.string().min(1).max(100),
  email: z.string().email().max(254),
  password: z.string().min(12).max(200),
  roleId: z.number().int(),
})

export const staffUpdateAccountRequestSchema = staffCreateAccountRequestSchema
  .omit({ password: true })
  .partial()
  .extend({ status: z.enum(['active', 'suspended']).optional() })

export type StaffLoginRequestDTO = z.infer<typeof staffLoginRequestSchema>
export type StaffVerifyOtpRequestDTO = z.infer<typeof staffVerifyOtpRequestSchema>
export type StaffChangePasswordRequestDTO = z.infer<typeof staffChangePasswordRequestSchema>
export type StaffCreateAccountRequestDTO = z.infer<typeof staffCreateAccountRequestSchema>
export type StaffUpdateAccountRequestDTO = z.infer<typeof staffUpdateAccountRequestSchema>

export const staffProfileSchema = z.object({
  id: z.number().int(),
  userId: z.string(),
  displayName: z.string(),
  roleId: z.number().int(),
  roleName: z.string().optional(),
  permissions: z.array(z.string()).readonly(),
})

export const staffAccountSchema = staffProfileSchema.extend({
  email: z.string(),
  status: z.string(),
  lastLoginAt: z.string().nullable(),
})
export const staffLoginResponseSchema = z.object({
  otpRequired: z.literal(true),
  expiresInSec: z.number().int(),
})
export const staffVerifyOtpResponseSchema = z.object({
  authenticated: z.literal(true),
  staff: staffProfileSchema,
})
export const staffMeResponseSchema = z.union([
  z.object({ authenticated: z.literal(false) }),
  staffVerifyOtpResponseSchema,
])
export const staffResendOtpResponseSchema = z.object({
  resent: z.literal(true),
  expiresInSec: z.number().int(),
})
export const staffLogoutResponseSchema = z.object({ loggedOut: z.literal(true) })
export const staffChangePasswordResponseSchema = z.object({ changed: z.literal(true) })
export const staffAccountsResponseSchema = z.object({ accounts: z.array(staffAccountSchema) })
export const staffCreateAccountResponseSchema = z.object({ id: z.number().int() })
export const staffUpdateAccountResponseSchema = z.object({ updated: z.literal(true) })
export const staffResetOtpResponseSchema = z.object({ reset: z.literal(true) })

export type StaffProfileDTO = z.infer<typeof staffProfileSchema>
export type StaffAccountDTO = z.infer<typeof staffAccountSchema>
export type StaffLoginResponseDTO = z.infer<typeof staffLoginResponseSchema>
export type StaffVerifyOtpResponseDTO = z.infer<typeof staffVerifyOtpResponseSchema>
export type StaffMeResponseDTO = z.infer<typeof staffMeResponseSchema>

/** OTP is issued either to log in or to register a member. */
export type OtpPurpose = 'login' | 'register'

export type OtpToken = {
  id: number
  memberId: number
  tokenHash: string
  purpose: OtpPurpose
  expiresAt: Date | string
  usedAt: Date | string | null
  failedAttempts: number
  lockedUntil: Date | string | null
  createdAt?: Date | string
}

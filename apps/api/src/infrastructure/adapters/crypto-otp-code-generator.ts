import type { OtpCodeGenerator } from '#application/ports/otp-code-generator.js'
import { generateOtp, hashOtp } from '#lib/otp.js'

/**
 * OTP codes are random by default. A fixed code can be supplied for local
 * verification, but only the composition root decides when that is allowed
 * (see `createContainer`, which drops it in production).
 */
export class CryptoOtpCodeGenerator implements OtpCodeGenerator {
  constructor(private readonly fixedCode?: string) {
    if (fixedCode !== undefined && !/^\d{6}$/.test(fixedCode)) {
      throw new Error('Fixed OTP code must be 6 digits')
    }
  }

  generate(): string {
    return this.fixedCode ?? generateOtp()
  }

  hash(code: string): string {
    return hashOtp(code)
  }
}

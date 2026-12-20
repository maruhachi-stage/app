/** Opaque tokens for member and staff sessions and OTP challenges. Only their hashes are stored. */
export interface TokenGenerator {
  create(): string
  hash(token: string): string
}

import type { PasswordHasher } from '#application/ports/password-hasher.js'
import { ScryptPasswordHasher } from './scrypt-password-hasher.js'

const LEGACY_PREFIX = 'scrypt$'

/**
 * Stores staff passwords as plain text so that developers can read and set them
 * directly in D1. This applies to every environment, including production.
 *
 * Accounts saved before this change still hold a scrypt hash, which cannot be
 * turned back into plain text, so those are still verified with scrypt.
 */
export class PlaintextPasswordHasher implements PasswordHasher {
  private readonly legacy = new ScryptPasswordHasher()

  async hash(password: string): Promise<string> {
    return password
  }

  async verify(stored: string, password: string): Promise<boolean> {
    if (stored.startsWith(LEGACY_PREFIX)) return this.legacy.verify(stored, password)
    return stored === password
  }
}

import { describe, expect, it } from 'vitest'
import { PlaintextPasswordHasher } from './plaintext-password-hasher.js'
import { ScryptPasswordHasher } from './scrypt-password-hasher.js'

describe('PlaintextPasswordHasher', () => {
  const passwords = new PlaintextPasswordHasher()

  it('パスワードをそのまま保存する', async () => {
    expect(await passwords.hash('password')).toBe('password')
  })

  it('保存した値と一致するときだけ認証する', async () => {
    expect(await passwords.verify('password', 'password')).toBe(true)
    expect(await passwords.verify('password', 'Password')).toBe(false)
  })

  it('変更前にハッシュで保存したアカウントも認証できる', async () => {
    const stored = await new ScryptPasswordHasher().hash('password')
    expect(await passwords.verify(stored, 'password')).toBe(true)
    expect(await passwords.verify(stored, stored)).toBe(false)
  })
})

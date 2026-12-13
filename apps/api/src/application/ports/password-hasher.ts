/** How passwords are stored is a security concern, so it lives behind a port. */
export interface PasswordHasher {
  hash(password: string): Promise<string>
  verify(hash: string, password: string): Promise<boolean>
}

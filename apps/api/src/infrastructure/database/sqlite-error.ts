/**
 * SQLite result codes of a violated unique index. D1 reports a constraint
 * failure as `SQLITE_CONSTRAINT (extended: SQLITE_CONSTRAINT_UNIQUE)`, and drizzle
 * wraps the driver error in a `DrizzleQueryError`, so the whole cause chain is
 * inspected for the code instead of the driver message.
 */
const UNIQUE_CONSTRAINT_CODE = /SQLITE_CONSTRAINT_(UNIQUE|PRIMARYKEY)\b/

const causeChain = (error: unknown): Error[] => {
  const chain: Error[] = []
  for (let current: unknown = error; current instanceof Error; current = current.cause) {
    chain.push(current)
  }
  return chain
}

export function isUniqueConstraintViolation(error: unknown): boolean {
  return causeChain(error).some((cause) => UNIQUE_CONSTRAINT_CODE.test(cause.message))
}

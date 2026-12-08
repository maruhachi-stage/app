import { zValidator } from '@hono/zod-validator'
import type { Hook } from '@hono/zod-validator'
import type { Context, MiddlewareHandler, ValidationTargets } from 'hono'
import type { ZodType } from 'zod'
import { AppError } from '#lib/errors.js'
import type { AppEnv } from '#types.js'

/**
 * Context of a route whose request data was produced by the route validators.
 * `valid()` resolves to the schema output, so a controller never parses input
 * itself.
 */
export type RouteContext<Validated extends Record<string, unknown>> = Context<
  AppEnv,
  string,
  { out: Validated }
>

/**
 * Nothing is rendered here: `errorHandler` already turns a `ZodError` into the
 * canonical `VALIDATION_ERROR` response, so a schema failure keeps answering
 * exactly what the handlers answered when they parsed the input themselves.
 */
const validationHook: Hook<unknown, AppEnv, string, keyof ValidationTargets> = (outcome) => {
  if (!outcome.success) throw outcome.error
}

const validator = (
  target: 'json' | 'query' | 'param',
  schema: ZodType,
): MiddlewareHandler<AppEnv> =>
  // The validated data reaches the controller through `c.req.valid(target)`.
  zValidator(target, schema, validationHook) as MiddlewareHandler<AppEnv>

export const queryParams = (schema: ZodType): MiddlewareHandler<AppEnv> =>
  validator('query', schema)

export const pathParams = (schema: ZodType): MiddlewareHandler<AppEnv> => validator('param', schema)

/**
 * Validates the JSON body of a route. Hono only reads a body that is announced
 * as JSON, and these endpoints have always answered `Invalid JSON body` for a
 * body they cannot parse, so the body is read here first. Hono caches the raw
 * text, so the validator re-reads it without consuming the request twice.
 *
 * `optional` is for routes whose body is only sent by some clients: an absent
 * body is then validated as the empty object, which a json validator cannot read
 * because there is nothing to parse.
 */
export const jsonBody = (
  schema: ZodType,
  { optional = false }: { optional?: boolean } = {},
): MiddlewareHandler<AppEnv> => {
  const validate = validator('json', schema)

  return async (c, next) => {
    const body = await c.req.text()
    if (!body) {
      if (!optional) throw new AppError('VALIDATION_ERROR', 'Invalid JSON body')
      c.req.addValidatedData('json', schema.parse({}) as Record<string, unknown>)
      await next()
      return
    }
    try {
      await c.req.json()
    } catch {
      throw new AppError('VALIDATION_ERROR', 'Invalid JSON body')
    }
    await validate(c, next)
  }
}

import type { Handler, MiddlewareHandler } from 'hono'
import type { AppEnv } from '#types.js'
import type { requestSchemas } from './schemas.js'

export type JsonObject = Record<string, unknown>

/** One business API route: the same definition registers the Hono route and builds the OpenAPI document. */
export type ApiRoute = {
  handler: Handler<AppEnv>
  middleware?: MiddlewareHandler<AppEnv>
  /** Request validators, run before the handler; the handler reads `c.req.valid()`. */
  validators?: MiddlewareHandler<AppEnv>[]
  method: 'get' | 'post' | 'patch' | 'put' | 'delete'
  path: string
  operationId: string
  summary: string
  tags: string[]
  parameters?: JsonObject[]
  requestBody?: JsonObject
  response?: JsonObject
  status?: number
  enveloped?: boolean
}

export const anyData = { type: 'object', additionalProperties: true }
export const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` })

export const requestBody = (
  schema: keyof typeof requestSchemas,
  description: string,
  required = true,
) => ({
  required,
  description,
  content: { 'application/json': { schema: ref(schema) } },
})

export const parameter = (
  name: string,
  location: 'path' | 'query' | 'header',
  description: string,
  required = false,
) => ({
  name,
  in: location,
  required: required || location === 'path',
  description,
  schema: { type: 'string' },
})

import { describe, expect, it } from 'vitest'
import { createApp } from '../../app.js'
import { env } from 'cloudflare:test'
import { ErrorCode } from '#domain/errors/appError.js'
import type { Env } from '#types.js'
import { openApiDocument } from './document.js'

describe('OpenAPI document', () => {
  it('describes the public API routes', () => {
    expect(openApiDocument.openapi).toBe('3.0.3')
    const registered = createApp()
      .routes.filter(({ method, path }) => path.startsWith('/api/') && method !== 'ALL')
      .map(({ method, path }) => method + ' ' + path.replace(/:(\w+)/g, '{$1}'))
    const documented = Object.entries(openApiDocument.paths).flatMap(([path, operations]) =>
      Object.keys(operations).map((method) => method.toUpperCase() + ' ' + path),
    )
    expect(documented.sort()).toEqual([...new Set(registered)].sort())
  })

  it('serves the complete document at the URL used by Swagger UI', async () => {
    const app = createApp()
    const bindings = env as unknown as Env
    const docs = await app.request('/api/docs', {}, bindings)
    expect(docs.status).toBe(200)
    expect(await docs.text()).toContain('/api/openapi.json')
    const spec = await app.request('/api/openapi.json', {}, bindings)
    expect(spec.status).toBe(200)
    expect(await spec.json()).toEqual(openApiDocument)
    expect(
      openApiDocument.components.schemas.ErrorResponse.properties.error.properties.code.enum,
    ).toEqual(Object.values(ErrorCode))
  })
})

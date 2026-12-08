import { Hono } from 'hono'
import type { Handler, MiddlewareHandler } from 'hono'
import { cors } from 'hono/cors'
import { csrf } from 'hono/csrf'
import type { AppEnv, Env } from '#types.js'
import { requestIdMiddleware } from '#presentation/middleware/requestId.js'
import { sessionMiddleware } from '#presentation/middleware/session.js'
import { errorHandler } from '#presentation/middleware/errorHandler.js'
import { auditLogMiddleware } from '#presentation/middleware/auditLog.js'
import { staffSessionMiddleware } from '#presentation/middleware/staff-session.js'
import { apiRoutes } from '#presentation/openapi/routes.js'
import { getContainer } from '#di/container.js'
import { swaggerUI } from '@hono/swagger-ui'
import { openApiDocument } from '#presentation/openapi/document.js'
import { imagesRoute } from '#presentation/routes/images.js'

const DEFAULT_CORS_ORIGIN = 'http://localhost:3030'

/**
 * Allowed browser origins come from the Worker environment, so they are
 * resolved per request instead of being frozen at module load.
 */
function allowedOrigins(env: Env | undefined): string[] {
  return (env?.CORS_ORIGIN ?? DEFAULT_CORS_ORIGIN)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

function matchesOrigin(pattern: string, origin: string): boolean {
  if (pattern === '*') return true
  if (!pattern.includes('*')) return pattern === origin

  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '[^.]+')
  return new RegExp(`^${escaped}$`).test(origin)
}

function isAllowedOrigin(env: Env | undefined, origin: string): boolean {
  return allowedOrigins(env).some((pattern) => matchesOrigin(pattern, origin))
}

export function createApp() {
  const app = new Hono<AppEnv>()

  app.use('/api/*', async (c, next) => {
    c.set('container', getContainer(c.env))
    await next()
  })

  app.use(
    '/api/*',
    cors({
      origin: (origin, c) => {
        if (isAllowedOrigin(c.env, origin)) return origin
        return null
      },
      credentials: true,
      allowHeaders: ['Content-Type'],
      allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    }),
  )

  app.use(
    '/api/*',
    csrf({
      origin: (origin, c) => isAllowedOrigin(c.env, origin),
    }),
  )
  app.use('/api/*', requestIdMiddleware)
  app.use('/api/*', sessionMiddleware)
  app.use('/api/*', auditLogMiddleware)

  app.use('/api/v1/staff/*', staffSessionMiddleware)
  for (const route of apiRoutes) {
    const [first, ...rest] = [
      ...(route.middleware ? [route.middleware] : []),
      ...(route.validators ?? []),
    ]
    if (!first) {
      app.on(route.method, route.path, route.handler)
      continue
    }
    // `on()` takes a fixed number of handlers, so the route's middleware chain
    // is typed as a tuple before it is spread into the registration.
    const handlers: [MiddlewareHandler<AppEnv>, ...MiddlewareHandler<AppEnv>[], Handler<AppEnv>] = [
      first,
      ...rest,
      route.handler,
    ]
    app.on(route.method, route.path, ...handlers)
  }

  app.use('/images/*', async (c, next) => {
    c.set('container', getContainer(c.env))
    await next()
  })
  app.route('/images', imagesRoute)

  app.get('/api/openapi.json', (c) => c.json(openApiDocument))
  app.get('/api/docs', swaggerUI({ url: '/api/openapi.json' }))

  app.onError(errorHandler)

  return app
}

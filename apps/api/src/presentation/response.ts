import type { ErrorCodeKey } from '#domain/errors/appError.js'

export function successResponse<T>(data: T, requestId: string) {
  return { data, meta: { requestId } } as const
}

export function errorResponse(
  code: ErrorCodeKey,
  message: string,
  requestId: string,
  details?: unknown,
) {
  return {
    error: { code, message, ...(details !== undefined ? { details } : {}) },
    meta: { requestId },
  } as const
}

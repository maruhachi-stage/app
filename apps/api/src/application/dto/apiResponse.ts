import type { ErrorCodeKey } from '#domain/errors/appError.js'

export type SuccessResponseDTO<T> = {
  data: T
  meta: { requestId: string }
}

export type ErrorResponseDTO = {
  error: { code: ErrorCodeKey; message: string; details?: unknown }
  meta: { requestId: string }
}

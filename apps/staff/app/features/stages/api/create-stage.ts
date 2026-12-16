import { staffApiPaths } from '~/features/shared/model/staff-api-paths'
import { apiPath } from '~/config/env'
import { ApiError } from '~/lib/api-client'

export type CreateStageInput = {
  title: string
  type: 'movie' | 'stage' | 'event'
  status: 'now_showing' | 'coming_soon'
  durationMin: number
  description: string
}

export async function createStage(
  input: CreateStageInput
): Promise<{ id: number }> {
  const response = await fetch(apiPath(staffApiPaths.stages), {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  })

  const payload = await response.json()

  if (!response.ok) {
    throw new ApiError(
      payload?.error?.code ?? 'HTTP_ERROR',
      payload?.error?.message ?? '作品の登録に失敗しました',
      payload?.error?.details,
      response.status,
    )
  }

  return payload.data as { id: number }
}

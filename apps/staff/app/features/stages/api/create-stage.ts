import { staffApiPaths } from '~/features/shared/model/staff-api-paths'
import { apiRequest } from '~/lib/api-client'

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
  return apiRequest<{ id: number }>(staffApiPaths.stages, {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

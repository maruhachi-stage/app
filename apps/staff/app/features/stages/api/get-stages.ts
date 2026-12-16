import { staffApiPaths } from '~/features/shared/model/staff-api-paths'
import type { Stage } from '~/features/stages/model/stage'
import type { StageDetail, StageScreening, StageUpdate } from '~/features/stages/model/stage-detail'
import { apiRequest } from '~/lib/api-client'

export type { Stage } from '~/features/stages/model/stage'

type StageResponse = Stage

type StageScheduleResponse = {
    scheduleId: number
    screenName: string
    startsAt: string
    endsAt: string
    totalSeats: number
    remainingSeats: number
}

type StageDetailResponse = {
    stage: StageResponse
    registeredStatus: StageDetail['registeredStatus']
    upcomingSchedules: StageScheduleResponse[]
}

/** 作品（映画・演劇・イベント）の一覧。 */
export async function getStages(): Promise<Stage[]> {
    const response = await apiRequest<{ items: StageResponse[] }>(staffApiPaths.stages)
    return response.items.map(toStage)
}

/** 作品の詳細と、これからの上映。 */
export async function getStageDetail(stageId: number): Promise<StageDetail> {
    const response = await apiRequest<StageDetailResponse>(`${staffApiPaths.stages}/${stageId}`)
    return {
        stage: toStage(response.stage),
        registeredStatus: response.registeredStatus,
        screenings: response.upcomingSchedules.map(toScreening),
    }
}

/** 作品の基本情報の更新。 */
export async function updateStage(stageId: number, input: StageUpdate): Promise<void> {
    await apiRequest(`${staffApiPaths.stages}/${stageId}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
    })
}

/** ポスターの差し替え。本文は画像ファイルそのもの。 */
export async function uploadPoster(stageId: number, file: File): Promise<void> {
    await apiRequest(`${staffApiPaths.stages}/${stageId}/poster`, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
    })
}

/** ポスターを外す。 */
export async function deletePoster(stageId: number): Promise<void> {
    await apiRequest(`${staffApiPaths.stages}/${stageId}/poster`, { method: 'DELETE' })
}

function toStage(response: StageResponse): Stage {
    return {
        id: response.id,
        type: response.type,
        title: response.title,
        description: response.description,
        durationMin: response.durationMin,
        thumbnailUrl: response.thumbnailUrl,
        status: response.status,
        playwright: response.playwright,
        director: response.director,
        tags: response.tags,
        startDate: response.startDate,
        endDate: response.endDate,
    }
}

const timeFormat = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
})

function toScreening(response: StageScheduleResponse): StageScreening {
    const sold = response.totalSeats - response.remainingSeats
    return {
        id: response.scheduleId,
        screen: response.screenName,
        time: `${timeFormat.format(new Date(response.startsAt))}〜`,
        rate: response.totalSeats > 0 ? Math.round((sold / response.totalSeats) * 100) : 0,
    }
}

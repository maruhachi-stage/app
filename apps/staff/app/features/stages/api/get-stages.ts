import { staffApiPaths } from '~/features/shared/model/staff-api-paths'
import type { Stage } from '~/features/stages/model/stage'
import type { StageDetail, StageScreening } from '~/features/stages/model/stage-detail'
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
        screenings: response.upcomingSchedules.map(toScreening),
    }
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

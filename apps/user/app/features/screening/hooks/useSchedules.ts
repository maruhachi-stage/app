import { useState, useEffect } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router'
import { apiFetch, ApiError } from '~/lib/api-client'
import { getNext7Days } from '~/features/shared/lib/date'
import type { Screening, Schedule, ScreeningType } from '~/features/screening/model/screening'

export interface UseSchedulesOptions {
    type?: ScreeningType
    category?: 'movie' | 'stage'
    idParamName?: string
}

type ScheduleResponse = {
    movie?: Screening
    stage?: Screening
    schedules: Schedule[]
}

export function useSchedules(options?: UseSchedulesOptions) {
    const params = useParams<Record<string, string>>()
    const idParamName = options?.idParamName ?? 'itemId'
    const itemId = params[idParamName]
    const [searchParams, setSearchParams] = useSearchParams()
    const selectedDate = searchParams.get('date') ?? ''
    const selectedType =
        options?.type ??
        options?.category ??
        ((searchParams.get('type') ?? searchParams.get('category') ?? 'movie') as ScreeningType)
    const navigate = useNavigate()

    // 取得条件をリクエストの key にして、loading / error / data を key との一致から導出する
    const key = [itemId ?? '', selectedDate, selectedType].join('|')
    const [loaded, setLoaded] = useState<{
        key: string
        data: { item: Screening; schedules: Schedule[] } | null
        error: string
    } | null>(null)
    const days = getNext7Days()

    useEffect(() => {
        if (!itemId) return

        const baseEndpoint =
            selectedType === 'stage' || selectedType === 'event'
                ? `/stages/${itemId}`
                : `/movies/${itemId}`
        const qs = selectedDate ? `?date=${selectedDate}` : ''

        apiFetch<ScheduleResponse>(`${baseEndpoint}/schedules${qs}`)
            .then((d) => {
                const baseItem = (d.movie ?? d.stage) as Screening | undefined
                if (!baseItem) {
                    setLoaded({ key, data: null, error: 'データ形式が不正です。' })
                    return
                }

                setLoaded({
                    key,
                    data: {
                        item: {
                            ...baseItem,
                            type: selectedType,
                        },
                        schedules: d.schedules,
                    },
                    error: '',
                })
            })
            .catch((err) => {
                if (err instanceof ApiError && err.status === 404) {
                    navigate(`/screenings?type=${selectedType}`, { replace: true })
                } else {
                    setLoaded({ key, data: null, error: '読み込みに失敗しました' })
                }
            })
    }, [itemId, key, navigate, selectedDate, selectedType])

    function setDate(date: string) {
        setSearchParams(
            (p) => {
                const n = new URLSearchParams(p)
                if (date && date !== selectedDate) n.set('date', date)
                else n.delete('date')
                return n
            },
            { preventScrollReset: true },
        )
    }

    function selectSchedule(scheduleId: number) {
        navigate(
            `/reservations/booking/${itemId}?date=${selectedDate}&scheduleId=${scheduleId}&type=${selectedType}`,
        )
    }

    const current = loaded?.key === key ? loaded : null

    return {
        data: current?.data ?? loaded?.data ?? null,
        loading: current === null,
        error: current?.error ?? '',
        days,
        selectedDate,
        setDate,
        selectSchedule,
        selectedType,
    }
}

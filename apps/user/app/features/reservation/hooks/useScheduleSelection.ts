import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { apiFetch } from '~/lib/api-client'
import { getNext7Days } from '~/features/shared/lib/date'
import type { Screening, Schedule, ScreeningType } from '~/features/screening/model/screening'

type ScheduleInfo = {
    scheduleId: number
    startsAt: string
    type: ScreeningType
}

export function useScheduleSelection() {
    const { movieId } = useParams<{ movieId: string }>()
    const [searchParams, setSearchParams] = useSearchParams()

    const selectedDate = searchParams.get('date') ?? ''
    const selectedScheduleId = searchParams.get('scheduleId')
        ? Number(searchParams.get('scheduleId'))
        : null
    const selectedType = (searchParams.get('type') ?? 'movie') as ScreeningType

    const [reloadKey, setReloadKey] = useState(0)

    // 取得条件をリクエストの key にして、loading / error / 取得結果を key との一致から導出する
    const screeningKey = [movieId ?? '', selectedType, reloadKey].join('|')
    const schedulesKey = [movieId ?? '', selectedDate, selectedType, reloadKey].join('|')

    const [screeningLoad, setScreeningLoad] = useState<{
        key: string
        screening: Screening | null
        error: string
    } | null>(null)
    const [schedulesLoad, setSchedulesLoad] = useState<{
        key: string
        schedules: Schedule[]
        error: string
    } | null>(null)

    const days = getNext7Days()

    useEffect(() => {
        if (!movieId) return

        const endpoint =
            selectedType === 'stage' || selectedType === 'event'
                ? `/stages/${movieId}`
                : `/movies/${movieId}`

        apiFetch<Screening>(endpoint)
            .then((m) =>
                setScreeningLoad({
                    key: screeningKey,
                    screening: { ...m, type: selectedType },
                    error: '',
                }),
            )
            .catch(() =>
                setScreeningLoad({
                    key: screeningKey,
                    screening: null,
                    error: '作品情報が見つかりません',
                }),
            )
    }, [movieId, screeningKey, selectedType])

    useEffect(() => {
        if (!selectedDate && selectedScheduleId) {
            apiFetch<ScheduleInfo>(`/schedules/${selectedScheduleId}`).then((sch) => {
                const date = new Date(sch.startsAt).toLocaleDateString('sv', {
                    timeZone: 'Asia/Tokyo',
                })
                setSearchParams(
                    (prev) => {
                        const p = new URLSearchParams(prev)
                        p.set('date', date)
                        p.set('type', sch.type)
                        return p
                    },
                    { replace: true },
                )
            })
        }
    }, [selectedDate, selectedScheduleId, setSearchParams, reloadKey])

    // スケジュールを取得（日付未選択時は全件）
    useEffect(() => {
        if (!movieId) return

        const endpoint =
            selectedType === 'stage' || selectedType === 'event'
                ? `/stages/${movieId}/schedules?date=${selectedDate}`
                : `/movies/${movieId}/schedules?date=${selectedDate}`

        apiFetch<{ schedules: Schedule[] }>(endpoint)
            .then((d) => {
                setSchedulesLoad({ key: schedulesKey, schedules: d.schedules, error: '' })
            })
            .catch(() => {
                setSchedulesLoad({
                    key: schedulesKey,
                    schedules: [],
                    error: '上映スケジュールの取得に失敗しました',
                })
            })
    }, [movieId, schedulesKey, selectedDate, selectedType])

    function retryLoadSchedules() {
        setReloadKey((prev) => prev + 1)
    }

    function setSelectedDate(date: string) {
        setSearchParams((prev) => {
            const p = new URLSearchParams(prev)
            if (date) p.set('date', date)
            else p.delete('date')
            p.delete('scheduleId')
            return p
        })
    }

    function setSelectedScheduleId(id: number | null) {
        setSearchParams((prev) => {
            const p = new URLSearchParams(prev)
            if (id) p.set('scheduleId', String(id))
            else p.delete('scheduleId')
            return p
        })
    }

    const screeningError = screeningLoad?.key === screeningKey ? screeningLoad.error : ''
    const schedulesError = schedulesLoad?.key === schedulesKey ? schedulesLoad.error : ''

    const screening =
        screeningLoad?.key === screeningKey
            ? screeningLoad.screening
            : (screeningLoad?.screening ?? null)

    return {
        movie: screening, // booking.tsx との後方互換のため movie として公開
        days,
        selectedDate,
        setSelectedDate,
        schedules: schedulesLoad?.key === schedulesKey ? schedulesLoad.schedules : [],
        selectedScheduleId,
        setSelectedScheduleId,
        loading: screeningLoad?.key !== screeningKey,
        error: schedulesError || screeningError,
        retryLoadSchedules,
    }
}

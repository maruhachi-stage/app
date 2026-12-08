import { useCallback, useEffect, useState } from 'react'
import type { SeatData, SeatMapData } from '~/features/reservation/domain/seat-layout'
import { apiFetch } from '~/lib/api-client'

export type { SeatData, SeatMapData }

const SEAT_STATUS_POLL_MS = 15_000

export function useSeatMap(selectedScheduleId: number | null) {
    const [reloadKey, setReloadKey] = useState(0)
    const [selectedSeatIds, setSelectedSeatIds] = useState<number[]>([])
    const [toastMsg, setToastMsg] = useState('')
    const [prevScheduleId, setPrevScheduleId] = useState(selectedScheduleId)

    // 上映回と再取得の単位を key にして、loading / error / mapData を key との一致から導出する
    const key = selectedScheduleId ? `${selectedScheduleId}:${reloadKey}` : null
    const [result, setResult] = useState<{
        key: string
        mapData: SeatMapData | null
        error: string
    } | null>(null)

    // 上映回の選択が外れたら選択済み座席を捨てる
    if (prevScheduleId !== selectedScheduleId) {
        setPrevScheduleId(selectedScheduleId)
        if (!selectedScheduleId) setSelectedSeatIds([])
    }

    const loadSeatMap = useCallback(
        (requestKey: string, scheduleId: number, showLoading: boolean) => {
            apiFetch<SeatMapData>(`/reservations/schedules/${scheduleId}/seats`)
                .then((data) => {
                    setResult({ key: requestKey, mapData: data, error: '' })
                    setSelectedSeatIds((prev) => {
                        const selectableIds = new Set(
                            data.seats
                                .filter((seat) => seat.status === 'available')
                                .map((seat) => seat.seatId),
                        )
                        return prev.filter((id) => selectableIds.has(id))
                    })
                })
                .catch(() => {
                    setResult((prev) => ({
                        key: requestKey,
                        mapData: showLoading ? null : (prev?.mapData ?? null),
                        error: '座席情報の取得に失敗しました',
                    }))
                    if (showLoading) setSelectedSeatIds([])
                })
        },
        [],
    )

    useEffect(() => {
        if (!key || !selectedScheduleId) return
        loadSeatMap(key, selectedScheduleId, true)
    }, [key, loadSeatMap, selectedScheduleId])

    useEffect(() => {
        if (!key || !selectedScheduleId) return
        const timer = window.setInterval(
            () => loadSeatMap(key, selectedScheduleId, false),
            SEAT_STATUS_POLL_MS,
        )
        return () => window.clearInterval(timer)
    }, [key, loadSeatMap, selectedScheduleId])

    function retryLoadSeatMap() {
        setReloadKey((prev) => prev + 1)
    }

    function showToast(msg: string) {
        setToastMsg(msg)
        setTimeout(() => setToastMsg(''), 2500)
    }

    function toggleSeat(seat: SeatData) {
        if (seat.status !== 'available') return
        if (selectedSeatIds.includes(seat.seatId)) {
            setSelectedSeatIds((prev) => prev.filter((id) => id !== seat.seatId))
        } else {
            if (selectedSeatIds.length >= 8) {
                showToast('最大8席まで選択できます。')
                return
            }
            setSelectedSeatIds((prev) => [...prev, seat.seatId])
        }
    }

    const current = result?.key === key ? result : null
    const mapData = key === null ? null : (current?.mapData ?? result?.mapData ?? null)

    return {
        mapData,
        mapLoading: key !== null && current === null,
        selectedSeatIds,
        toggleSeat,
        error: current?.error ?? '',
        toastMsg,
        showToast,
        retryLoadSeatMap,
    }
}

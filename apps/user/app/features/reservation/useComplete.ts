import { useEffect, useState } from 'react'

type ReservationResult = {
    reservationId: number
    reservationCode: string
    totalPrice: number
    qrCodeUrl: string
}

const COMPLETE_KEY = 'hal_cinema_last_reservation'

function readLastReservation(): ReservationResult | null {
    if (typeof window === 'undefined') return null
    const raw = sessionStorage.getItem(COMPLETE_KEY)
    return raw ? (JSON.parse(raw) as ReservationResult) : null
}

export function useComplete() {
    // 表示に使うのは初回描画時の値だけなので、初期値として読み込む
    const [result] = useState<ReservationResult | null>(readLastReservation)

    useEffect(() => {
        sessionStorage.removeItem(COMPLETE_KEY)
    }, [])

    return { result }
}

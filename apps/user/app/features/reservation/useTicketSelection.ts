import { useState, useEffect } from 'react'
import { apiFetch } from '~/lib/api-client'
import { useReservationFlow } from '~/features/reservation/hooks/useReservationFlow'
import type { TicketCounts, TicketType } from '~/features/reservation/domain/ticket'
import type { SelectedSeat } from '~/features/reservation/domain/draft'

export function useTicketSelection() {
    const { state, setTickets } = useReservationFlow()
    const [seats, setSeats] = useState<SelectedSeat[]>(state.selectedSeats ?? [])

    const scheduleId = state.scheduleId
    // 券種の構成と上映回を key にして、quoting / totalPrice を key との一致から導出する
    const quoteKey =
        scheduleId && seats.length > 0 ? `${scheduleId}:${countsKey(countByType(seats))}` : null
    const [quote, setQuote] = useState<{ key: string; totalPrice: number } | null>(null)
    const current = quote?.key === quoteKey ? quote : null
    const totalPrice = current?.totalPrice ?? 0
    const quoting = quoteKey !== null && current === null

    useEffect(() => {
        if (!scheduleId || !quoteKey) return

        apiFetch<{ totalPrice: number }>('/reservations/quote', {
            method: 'POST',
            body: JSON.stringify({ scheduleId, ticketCounts: countByType(seats) }),
        })
            .then((d) => setQuote({ key: quoteKey, totalPrice: d.totalPrice }))
            // 金額の取得に失敗した場合は直前の金額を保つ
            .catch(() => setQuote((prev) => ({ key: quoteKey, totalPrice: prev?.totalPrice ?? 0 })))
    }, [quoteKey, scheduleId, seats])

    function updateSeatTicketType(seatId: number, type: TicketType) {
        setSeats((prev) => prev.map((s) => (s.seatId === seatId ? { ...s, ticketType: type } : s)))
    }

    function submit() {
        setTickets(seats, countByType(seats), totalPrice)
    }

    return { seats, totalPrice, quoting, updateSeatTicketType, submit }
}

function countByType(seats: SelectedSeat[]): TicketCounts {
    const counts = { general: 0, university: 0, highschool: 0, child: 0 }
    seats.forEach((s) => {
        counts[s.ticketType as keyof typeof counts]++
    })
    return counts
}

function countsKey(counts: TicketCounts): string {
    return [counts.general, counts.university, counts.highschool, counts.child].join('/')
}

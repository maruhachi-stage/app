// Presentation: 予約フローのContext Provider
import { useState, useCallback, type ReactNode } from 'react'
import type { ReservationFlowState, FlowStep } from '~/features/reservation/domain/flow'
import type { SelectedSeat } from '~/features/reservation/domain/draft'
import type { TicketCounts } from '~/features/reservation/domain/ticket'
import { canProceed } from '~/features/reservation/domain/flow-guards'
import {
    ReservationFlowContext,
    type ReservationFlowContextValue,
} from '~/features/reservation/hooks/useReservationFlow'

const STORAGE_KEY = 'hal_cinema_reservation_draft'
const COMPLETE_KEY = 'hal_cinema_last_reservation'

function loadState(): ReservationFlowState {
    if (typeof window === 'undefined') return {}
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY)
        return raw ? (JSON.parse(raw) as ReservationFlowState) : {}
    } catch {
        return {}
    }
}

function saveState(state: ReservationFlowState): void {
    if (typeof window === 'undefined') return
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function ReservationFlowProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<ReservationFlowState>(loadState)

    const update = useCallback((partial: Partial<ReservationFlowState>) => {
        setState((prev) => {
            const next = { ...prev, ...partial }
            saveState(next)
            return next
        })
    }, [])

    const setSeatsAndHold = useCallback(
        (data: Parameters<ReservationFlowContextValue['setSeatsAndHold']>[0]) => {
            update({
                scheduleId: data.scheduleId,
                reservationCode: data.reservationCode,
                expiresAt: data.expiresAt,
                selectedSeats: data.selectedSeats,
                layoutVersion: data.layoutVersion,
            })
        },
        [update],
    )

    const setBookingType = useCallback(
        (type: 'member' | 'guest') => update({ bookingType: type }),
        [update],
    )

    const setCustomer = useCallback((customer: { email: string }) => update({ customer }), [update])

    const setTickets = useCallback(
        (seats: SelectedSeat[], counts: TicketCounts, totalPrice: number) =>
            update({ selectedSeats: seats, ticketCounts: counts, totalPrice }),
        [update],
    )

    const setPaymentCard = useCallback(
        (card: { cardNo: string; expiry: string; cvv: string }) => update({ paymentCard: card }),
        [update],
    )

    const completeFlow = useCallback(
        (result: Parameters<ReservationFlowContextValue['completeFlow']>[0]) => {
            sessionStorage.setItem(COMPLETE_KEY, JSON.stringify(result))
            sessionStorage.removeItem(STORAGE_KEY)
            setState({})
        },
        [],
    )

    const clearFlow = useCallback(() => {
        sessionStorage.removeItem(STORAGE_KEY)
        setState({})
    }, [])

    const canProceedTo = useCallback((step: FlowStep) => canProceed(state, step), [state])

    return (
        <ReservationFlowContext.Provider
            value={{
                state,
                setSeatsAndHold,
                setBookingType,
                setCustomer,
                setTickets,
                setPaymentCard,
                completeFlow,
                clearFlow,
                canProceedTo,
            }}
        >
            {children}
        </ReservationFlowContext.Provider>
    )
}

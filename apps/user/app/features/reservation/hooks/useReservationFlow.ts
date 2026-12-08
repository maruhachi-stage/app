// Application: 予約フローのContextと参照hook
import { createContext, useContext } from 'react'
import type {
    ReservationFlowState,
    FlowStep,
    GuardResult,
} from '~/features/reservation/domain/flow'
import type { SelectedSeat } from '~/features/reservation/domain/draft'
import type { TicketCounts } from '~/features/reservation/domain/ticket'

export type ReservationFlowContextValue = {
    state: ReservationFlowState
    setSeatsAndHold: (data: {
        scheduleId: number
        reservationCode: string
        expiresAt: string
        selectedSeats: SelectedSeat[]
        layoutVersion: number
    }) => void
    setBookingType: (type: 'member' | 'guest') => void
    setCustomer: (customer: { email: string }) => void
    setTickets: (seats: SelectedSeat[], counts: TicketCounts, totalPrice: number) => void
    setPaymentCard: (card: { cardNo: string; expiry: string; cvv: string }) => void
    completeFlow: (result: {
        reservationId: number
        reservationCode: string
        totalPrice: number
        qrCodeUrl: string
    }) => void
    clearFlow: () => void
    canProceedTo: (step: FlowStep) => GuardResult
}

export const ReservationFlowContext = createContext<ReservationFlowContextValue | null>(null)

export function useReservationFlow(): ReservationFlowContextValue {
    const ctx = useContext(ReservationFlowContext)
    if (!ctx) throw new Error('useReservationFlow must be used within ReservationFlowProvider')
    return ctx
}

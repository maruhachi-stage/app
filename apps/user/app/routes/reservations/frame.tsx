import { Outlet } from 'react-router'
import { ReservationHeader } from '~/features/reservation/components/ReservationHeader'
import { ReservationStepBanner } from '~/features/reservation/components/ReservationStepBanner'
import { ReservationFlowProvider } from '~/features/reservation/components/ReservationFlowProvider'

export default function ReservationLayout() {
    return (
        <ReservationFlowProvider>
            <ReservationHeader />
            <ReservationStepBanner />
            <main className="reservation-container flex-1">
                <Outlet />
            </main>
        </ReservationFlowProvider>
    )
}

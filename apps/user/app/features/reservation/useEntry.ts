import { useReservationFlow } from '~/features/reservation/hooks/useReservationFlow'

export function useEntry() {
    const { setBookingType } = useReservationFlow()

    function selectGuest() {
        setBookingType('guest')
    }

    return { selectGuest }
}

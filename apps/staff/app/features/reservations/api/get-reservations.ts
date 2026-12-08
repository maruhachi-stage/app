import { reservations } from '~/features/reservations/mock/data'
export async function getReservations() {
    return Promise.resolve(reservations)
}

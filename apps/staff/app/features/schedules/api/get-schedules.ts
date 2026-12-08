import { dates, slots } from '~/features/schedules/mock/data'
export async function getSchedules() {
    return Promise.resolve({ dates, slots })
}

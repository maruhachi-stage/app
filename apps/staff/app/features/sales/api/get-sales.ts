import { categorySales, dailySales, workSales } from '~/features/sales/mock/data'
export async function getSales() {
    return Promise.resolve({ categorySales, dailySales, workSales })
}

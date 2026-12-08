import type { Route } from './+types/pricing'
import { PricingPage } from '~/features/pricing/pages/PricingPage'

export function meta(_: Route.MetaArgs) {
    return [{ title: '料金設定 | maruhachi 管理画面' }]
}

export default function PricingRoute() {
    return <PricingPage />
}

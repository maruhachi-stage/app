import type { Route } from './+types/screens'
import { ScreensPage } from '~/features/screens/pages/ScreensPage'

export function meta(): Route.MetaDescriptors {
    return [{ title: '座席レイアウト | 丸八ステージ スタッフ画面' }]
}

export default function ScreensRoute() {
    return <ScreensPage />
}

import type { Route } from './+types/home'
import { HomePage } from '~/features/home/pages/HomePage'

export function meta(): Route.MetaDescriptors {
    return [
        { title: 'トップ | maruhachi 管理画面' },
        { name: 'description', content: 'maruhachi 管理画面' },
    ]
}

export default function HomeRoute() {
    return <HomePage />
}

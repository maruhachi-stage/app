import type { Route } from './+types/users'
import { UsersPage } from '~/features/users/pages/UsersPage'

export function meta(): Route.MetaDescriptors {
    return [{ title: 'ユーザ管理 | maruhachi 管理画面' }]
}

export default function UsersRoute() {
    return <UsersPage />
}

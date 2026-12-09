import type { Route } from './+types/members'
import { MembersPage } from '~/features/members/pages/MembersPage'

export function meta(): Route.MetaDescriptors {
    return [{ title: '会員 | maruhachi 管理画面' }]
}

export default function MembersRoute() {
    return <MembersPage />
}

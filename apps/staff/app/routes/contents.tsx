import type { Route } from './+types/contents'
import { ContentsPage } from '~/features/contents/pages/ContentsPage'
export function meta(_: Route.MetaArgs) {
    return [{ title: '映画・演劇情報管理 | マルハチステージ' }]
}
export default function ContentsPageRoute() {
    return <ContentsPage />
}

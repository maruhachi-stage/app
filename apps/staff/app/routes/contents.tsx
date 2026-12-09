import type { Route } from './+types/contents'
import { contentItems } from '~/features/contents/mock/data'
import { ContentsPage } from '~/features/contents/pages/ContentsPage'
export function meta(): Route.MetaDescriptors {
    return [{ title: '映画・演劇情報管理 | マルハチステージ' }]
}
export default function ContentsPageRoute() {
    return <ContentsPage items={contentItems} />
}

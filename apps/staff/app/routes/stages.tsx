import type { Route } from './+types/stages'
import { stageItems } from '~/features/stages/mock/data'
import { StagesPage } from '~/features/stages/pages/StagesPage'
export function meta(): Route.MetaDescriptors {
    return [{ title: 'ステージ | マルハチステージ' }]
}
export default function StagesPageRoute() {
    return <StagesPage items={stageItems} />
}

import type { Route } from './+types/stages'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { useStages } from '~/features/stages/hooks/useStages'
import { StagesPage } from '~/features/stages/pages/StagesPage'

export function meta(): Route.MetaDescriptors {
    return [{ title: 'ステージ | マルハチステージ' }]
}

export default function StagesPageRoute() {
    const { stages, loading, error, reload } = useStages()
    if (loading) return <LoadingMessage />
    if (error || !stages) return <ErrorMessage message={error} onRetry={() => void reload()} />
    return <StagesPage items={stages} />
}

import { useParams } from 'react-router'
import { slots } from '~/features/schedules/mock/data'
import { stageDetail, stageDetailCode } from '~/features/stages/mock/detail'
import { StageDetailPage } from '~/features/stages/pages/StageDetailPage'

export function meta() {
    return [{ title: `${stageDetail.title} | マルハチステージ` }]
}

export default function StageDetailRoute() {
    const { code } = useParams()
    const screenings = slots
        .filter((slot) => slot.title === stageDetail.title)
        .map((slot) => ({
            id: slot.id,
            screen: slot.screen,
            time: slot.time,
            rate: slot.rate,
        }))

    return (
        <StageDetailPage
            stage={stageDetail}
            code={code ?? stageDetailCode}
            screenings={screenings}
        />
    )
}

import { Card } from 'material/react'
import { useNavigate } from 'react-router'
import { STAGE_TYPE_LABEL, stagePeriod, type Stage } from '~/features/stages/model/stage'
import { stageDetailPath } from '~/features/stages/model/stage-detail'

/**
 * 関連作品。M3 の Card を横に並べ、スナップするカルーセル風の帯にする。
 * material の Carousel は画像前提で、モックに画像がないためカードで組む。
 */
export function StageRelatedCarousel({ stages }: { stages: readonly Stage[] }) {
    const navigate = useNavigate()

    return (
        <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
            {stages.map((stage) => (
                <Card
                    key={stage.id}
                    variant="filled"
                    clickable
                    className="w-56 flex-none snap-start p-4"
                    onClick={() => navigate(stageDetailPath(stage))}
                >
                    <p className="font-black">{stage.title}</p>
                    <p className="mt-1 text-xs font-bold text-admin-muted-foreground">
                        {STAGE_TYPE_LABEL[stage.type]}
                    </p>
                    <p className="mt-3 text-xs font-bold text-admin-muted-foreground">
                        {stagePeriod(stage)}
                    </p>
                </Card>
            ))}
        </div>
    )
}

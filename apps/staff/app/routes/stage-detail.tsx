import { useParams } from 'react-router'
import { Link } from 'react-router'
import { slots } from '~/features/schedules/mock/data'
import { stageItems } from '~/features/stages/mock/data'
import { stageCode } from '~/features/stages/model/stage-detail'
import { StageDetailPage } from '~/features/stages/pages/StageDetailPage'

export function meta({ params }: { params: Record<string, string | undefined> }) {
    const stage = stageItems.find((item) => stageCode(item) === params.code)
    return [{ title: `${stage?.title ?? '作品詳細'} | マルハチステージ` }]
}

export default function StageDetailRoute() {
    const { code } = useParams()
    const stage = stageItems.find((item) => stageCode(item) === code)

    if (!stage) {
        return (
            <section className="mx-auto max-w-md py-16 text-center">
                <h1 className="text-2xl font-black">作品が見つかりません</h1>
                <p className="mt-2 text-sm font-bold text-admin-muted-foreground">
                    ステージ番号 {code} の作品は登録されていません。
                </p>
                <Link to="/stages" className="text-link mt-6 inline-block">
                    ステージ一覧へ戻る
                </Link>
            </section>
        )
    }

    const screenings = slots
        .filter((slot) => slot.title === stage.title)
        .map((slot) => ({
            id: slot.id,
            screen: slot.screen,
            time: slot.time,
            rate: slot.rate,
        }))
    const related = stageItems
        .filter((item) => item.id !== stage.id)
        .sort((a, b) => Number(b.type === stage.type) - Number(a.type === stage.type))
        .slice(0, 8)

    return (
        <StageDetailPage
            stage={stage}
            code={code ?? stageCode(stage)}
            screenings={screenings}
            related={related}
        />
    )
}

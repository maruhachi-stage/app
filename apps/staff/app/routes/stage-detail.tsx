import { Link, useParams } from 'react-router'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { useStageDetail } from '~/features/stages/hooks/useStageDetail'
import { parseStageCode } from '~/features/stages/model/stage-detail'
import { StageDetailPage } from '~/features/stages/pages/StageDetailPage'

const TITLE_SUFFIX = 'マルハチステージ'

export function meta() {
    return [{ title: `作品詳細 | ${TITLE_SUFFIX}` }]
}

export default function StageDetailRoute() {
    const { code } = useParams()
    // 関連作品から別の作品へ移ったとき、前の作品の状態を持ち越さないよう作り直す
    return <StageDetailContent key={code} code={code ?? ''} />
}

function StageDetailContent({ code }: { code: string }) {
    const { detail, loading, notFound, error, reload } = useStageDetail(parseStageCode(code))

    if (notFound) return <StageNotFound code={code} />
    if (loading) return <LoadingMessage />
    if (error || !detail) return <ErrorMessage message={error} onRetry={() => void reload()} />

    return (
        <>
            <title>{`${detail.stage.title} | ${TITLE_SUFFIX}`}</title>
            <StageDetailPage
                stage={detail.stage}
                code={code}
                screenings={detail.screenings}
                related={detail.related}
            />
        </>
    )
}

function StageNotFound({ code }: { code: string }) {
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

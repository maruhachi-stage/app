import { Button } from 'material/react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { useStaffAuth } from '~/features/auth/hooks/useStaffAuth'
import { can, STAFF_PERMISSIONS } from '~/features/auth/model/staff'
import { deletePoster, updateStage, uploadPoster } from '~/features/stages/api/get-stages'
import { StageEditDialog } from '~/features/stages/components/StageEditDialog'
import { useStageDetail } from '~/features/stages/hooks/useStageDetail'
import { parseStageCode, type StageUpdate } from '~/features/stages/model/stage-detail'
import type { PosterChange } from '~/features/stages/model/stage-edit'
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
    const { detail, loading, notFound, error, reload, refresh } = useStageDetail(
        parseStageCode(code),
    )
    const { staff } = useStaffAuth()
    const [editing, setEditing] = useState(false)

    if (notFound) return <StageNotFound code={code} />
    if (loading) return <LoadingMessage />
    if (error || !detail) return <ErrorMessage message={error} onRetry={() => void reload()} />

    const editable = can(staff, STAFF_PERMISSIONS.contentWrite)

    async function save(stageId: number, input: StageUpdate, poster: PosterChange) {
        await updateStage(stageId, input)
        if (poster.kind === 'replace') await uploadPoster(stageId, poster.file)
        if (poster.kind === 'remove') await deletePoster(stageId)
        setEditing(false)
        await refresh()
    }

    return (
        <>
            <title>{`${detail.stage.title} | ${TITLE_SUFFIX}`}</title>
            <StageDetailPage
                stage={detail.stage}
                code={code}
                screenings={detail.screenings}
                related={detail.related}
                onEdit={editable ? () => setEditing(true) : undefined}
            />
            {editing && (
                <StageEditDialog
                    stage={detail.stage}
                    status={detail.registeredStatus}
                    tagSuggestions={detail.tagSuggestions}
                    onClose={() => setEditing(false)}
                    onSave={(input, poster) => save(detail.stage.id, input, poster)}
                />
            )}
        </>
    )
}

function StageNotFound({ code }: { code: string }) {
    const navigate = useNavigate()
    return (
        <section className="mx-auto max-w-md py-16 text-center">
            <h1 className="text-2xl font-black">作品が見つかりません</h1>
            <p className="mt-2 text-sm font-bold text-admin-muted-foreground">
                ステージ番号 {code} の作品は登録されていません。
            </p>
            <div className="mt-6 flex justify-center">
                <Button variant="text" onClick={() => navigate('/stages')}>
                    ステージ一覧へ戻る
                </Button>
            </div>
        </section>
    )
}

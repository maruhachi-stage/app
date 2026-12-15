import { Button, Dialog } from 'material/react'
import type { Stage } from '~/features/stages/model/stage'

/** 削除の確認。M3 のダイアログで、削除だけエラー色にする。 */
export function StageDeleteDialog({
    stage,
    onCancel,
    onConfirm,
}: {
    stage: Stage | null
    onCancel: () => void
    onConfirm: () => void
}) {
    return (
        <Dialog open={stage !== null} headline="作品を削除しますか？" onClose={onCancel}>
            <p className="text-sm text-admin-muted-foreground">
                「{stage?.title}」を一覧から削除します。この操作は取り消せません。
            </p>
            <Button slot="actions" variant="text" onClick={onCancel}>
                キャンセル
            </Button>
            <Button
                slot="actions"
                variant="text"
                className="[--mtrl-button-text-color:var(--mtrl-sys-color-error)]"
                onClick={onConfirm}
            >
                削除
            </Button>
        </Dialog>
    )
}

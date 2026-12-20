import { Button, Dialog } from 'material/react'
import type { Member } from '~/features/members/model/member'

/** 削除の確認。M3 のダイアログで、削除だけエラー色にする。 */
export function MemberDeleteDialog({
    member,
    onCancel,
    onConfirm,
}: {
    member: Member | null
    onCancel: () => void
    onConfirm: () => void
}) {
    return (
        <Dialog open={member !== null} headline="会員を削除しますか？" onClose={onCancel}>
            <p className="text-sm text-admin-muted-foreground">
                「{member?.name}」を一覧から削除します。この操作は取り消せません。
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

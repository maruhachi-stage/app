import { Button, Dialog } from 'material/react'
import type { ReactNode } from 'react'
import { MEMBER_STATUS_LABELS, type Member } from '~/features/members/model/member'
import { formatDate } from '~/features/shared/lib/format'

/** Figma に詳細画面が無いため補完したダイアログ。表示のみで編集はできない。 */
export function MemberDetailDialog({ member, onClose }: { member: Member; onClose: () => void }) {
    return (
        <Dialog open headline="ユーザー詳細" onClose={onClose}>
            <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-3 text-sm">
                <Item label="ユーザーID">{member.id}</Item>
                <Item label="ユーザー名">
                    {member.name}
                    <span className="ml-2 text-xs text-admin-muted-foreground">{member.kana}</span>
                </Item>
                <Item label="メールアドレス">{member.email}</Item>
                <Item label="電話番号">{member.phone}</Item>
                <Item label="登録日">{formatDate(member.registeredAt)}</Item>
                <Item label="最終予約日">
                    {member.lastReservedAt ? formatDate(member.lastReservedAt) : '—'}
                </Item>
                <Item label="予約回数">{member.reservationCount}回</Item>
                <Item label="状態">{MEMBER_STATUS_LABELS[member.status]}</Item>
            </dl>
            <Button slot="actions" variant="text" onClick={onClose}>
                閉じる
            </Button>
        </Dialog>
    )
}

function Item({ label, children }: { label: string; children: ReactNode }) {
    return (
        <>
            <dt className="text-admin-muted-foreground">{label}</dt>
            <dd>{children}</dd>
        </>
    )
}

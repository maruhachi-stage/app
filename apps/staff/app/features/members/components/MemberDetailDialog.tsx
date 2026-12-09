import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { FiX } from 'react-icons/fi'
import { MEMBER_STATUS_LABELS, type Member } from '~/features/members/model/member'
import { formatDate } from '~/features/shared/lib/format'

/** Figma に詳細画面が無いため補完したダイアログ。表示のみで編集はできない。 */
export function MemberDetailDialog({ member, onClose }: { member: Member; onClose: () => void }) {
    const ref = useRef<HTMLDialogElement>(null)

    useEffect(() => {
        ref.current?.showModal()
    }, [])

    return (
        <dialog
            ref={ref}
            onClose={onClose}
            aria-labelledby="member-detail-title"
            className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-md border border-admin-border bg-admin-surface p-0 text-admin-foreground backdrop:bg-black/60"
        >
            <div className="flex items-center justify-between border-b border-admin-border px-5 py-4">
                <h2 id="member-detail-title" className="text-lg font-bold">
                    ユーザー詳細
                </h2>
                <button
                    type="button"
                    aria-label="閉じる"
                    onClick={() => ref.current?.close()}
                    className="grid size-8 place-items-center rounded-md text-admin-muted-foreground hover:bg-admin-muted"
                >
                    <FiX />
                </button>
            </div>
            <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-3 px-5 py-5 text-sm">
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
            <div className="flex justify-end border-t border-admin-border px-5 py-4">
                <button
                    type="button"
                    onClick={() => ref.current?.close()}
                    className="secondary-button h-9"
                >
                    閉じる
                </button>
            </div>
        </dialog>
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

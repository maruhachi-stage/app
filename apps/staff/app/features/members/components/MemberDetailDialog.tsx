import editIcon from '@material-symbols/svg-400/outlined/edit.svg?raw'
import { Button, Dialog } from 'material/react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { MemberEditFields } from '~/features/members/components/MemberEditFields'
import { MEMBER_STATUS_LABELS, type Member } from '~/features/members/model/member'
import {
    applyEditValues,
    toEditValues,
    validateMemberEdit,
    type MemberEditValues,
} from '~/features/members/model/member-edit'
import { formatDate } from '~/features/shared/lib/format'
import { iconMarkup } from '~/features/shared/model/icon-markup'

/**
 * 会員の詳細と編集。一覧メニューの「編集」は、この詳細画面を編集状態で開く
 * だけの入り口なので、編集の処理はここに1つだけ置く。
 */
export function MemberDetailDialog({
    member,
    startEditing = false,
    onClose,
    onSave,
}: {
    member: Member
    startEditing?: boolean
    onClose: () => void
    onSave: (member: Member) => void
}) {
    const [current, setCurrent] = useState(member)
    const [editing, setEditing] = useState(startEditing)
    const [values, setValues] = useState<MemberEditValues>(() => toEditValues(member))
    const [error, setError] = useState('')

    function startEdit() {
        setValues(toEditValues(current))
        setError('')
        setEditing(true)
    }

    function cancelEdit() {
        setError('')
        setEditing(false)
    }

    function save() {
        const invalid = validateMemberEdit(values)
        if (invalid) return setError(invalid)
        const updated = applyEditValues(current, values)
        setCurrent(updated)
        setEditing(false)
        onSave(updated)
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        save()
    }

    const headline = editing ? 'ユーザー情報の編集' : 'ユーザー詳細'

    return (
        <Dialog
            open
            aria-label={headline}
            headline={
                editing ? headline : <MemberDetailHeadline title={headline} onEdit={startEdit} />
            }
            onClose={onClose}
        >
            {editing ? (
                <form onSubmit={submit} className="grid gap-4">
                    <MemberEditFields values={values} onChange={setValues} />
                    {error && (
                        <p role="alert" className="text-sm font-bold text-admin-danger">
                            {error}
                        </p>
                    )}
                    {/* 入力欄で Enter を押したときの送信先。M3 のボタンは既定の送信ボタンにならない */}
                    <button type="submit" hidden />
                </form>
            ) : (
                <MemberDetailBody member={current} />
            )}
            {editing ? (
                <>
                    <Button slot="actions" variant="text" onClick={cancelEdit}>
                        キャンセル
                    </Button>
                    <Button slot="actions" variant="filled" onClick={save}>
                        保存
                    </Button>
                </>
            ) : (
                <Button slot="actions" variant="text" onClick={onClose}>
                    閉じる
                </Button>
            )}
        </Dialog>
    )
}

/** 見出しと編集の入り口を同じ行に置く。 */
function MemberDetailHeadline({ title, onEdit }: { title: string; onEdit: () => void }) {
    return (
        <span className="flex items-center justify-between gap-4">
            <span>{title}</span>
            <Button variant="tonal" size="s" icon={iconMarkup(editIcon)} onClick={onEdit}>
                編集
            </Button>
        </span>
    )
}

function MemberDetailBody({ member }: { member: Member }) {
    return (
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

import { Button, Dialog } from 'material/react'
import { useState, type FormEvent } from 'react'
import type { Member } from '~/features/members/model/member'
import type { MemberField } from '~/features/members/model/member-field'
import { SelectField, TextField } from '~/features/shared/components/FormFields'

/** 項目1つだけを編集するダイアログ。保存に失敗したら入力を残したままエラーを出す。 */
export function MemberFieldDialog({
    member,
    field,
    onClose,
    onSave,
}: {
    member: Member
    field: MemberField
    onClose: () => void
    onSave: (member: Member) => Promise<void>
}) {
    const [value, setValue] = useState(() => field.value(member))
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    async function save() {
        const invalid = field.validate(value)
        if (invalid) return setError(invalid)
        setSaving(true)
        setError('')
        try {
            await onSave(field.apply(member, value))
        } catch {
            setError('保存に失敗しました。時間をおいてもう一度お試しください')
            setSaving(false)
        }
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void save()
    }

    return (
        <Dialog
            open
            headline={`${field.label}を編集`}
            onClose={onClose}
            no-close-on-escape={saving}
            no-close-on-scrim-click={saving}
        >
            <form onSubmit={submit} className="grid gap-4">
                {field.options ? (
                    <SelectField
                        label={field.label}
                        value={value}
                        onChange={setValue}
                        options={field.options}
                        disabled={saving}
                    />
                ) : (
                    <TextField
                        label={field.label}
                        value={value}
                        onChange={setValue}
                        type={field.type}
                        disabled={saving}
                        required
                    />
                )}
                {error && (
                    <p role="alert" className="text-sm font-bold text-admin-danger">
                        {error}
                    </p>
                )}
                {/* 入力欄で Enter を押したときの送信先。M3 のボタンは既定の送信ボタンにならない */}
                <button type="submit" hidden disabled={saving} />
            </form>
            <Button slot="actions" variant="text" onClick={onClose} disabled={saving}>
                キャンセル
            </Button>
            <Button slot="actions" variant="filled" onClick={() => void save()} disabled={saving}>
                {saving ? '保存中…' : '保存'}
            </Button>
        </Dialog>
    )
}

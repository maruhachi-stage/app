import { SelectField, TextField } from '~/features/shared/components/FormFields'
import { MEMBER_STATUS_LABELS } from '~/features/members/model/member'
import type { MemberEditValues } from '~/features/members/model/member-edit'

/** 会員の編集欄。値は呼び出し元のダイアログが state で持つ。 */
export function MemberEditFields({
    values,
    onChange,
}: {
    values: MemberEditValues
    onChange: (values: MemberEditValues) => void
}) {
    const patch = (next: Partial<MemberEditValues>) => onChange({ ...values, ...next })

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                    label="ユーザー名"
                    value={values.name}
                    onChange={(value) => patch({ name: value })}
                    required
                    maxLength={100}
                />
                <TextField
                    label="ふりがな"
                    value={values.kana}
                    onChange={(value) => patch({ kana: value })}
                    maxLength={100}
                />
            </div>
            <TextField
                label="メールアドレス"
                type="email"
                value={values.email}
                onChange={(value) => patch({ email: value })}
                required
            />
            <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                    label="電話番号"
                    value={values.phone}
                    onChange={(value) => patch({ phone: value })}
                    maxLength={20}
                />
                <SelectField
                    label="状態"
                    value={values.status}
                    onChange={(value) => patch({ status: value as MemberEditValues['status'] })}
                    options={[
                        { value: 'active', label: MEMBER_STATUS_LABELS.active },
                        { value: 'withdrawn', label: MEMBER_STATUS_LABELS.withdrawn },
                    ]}
                />
            </div>
        </>
    )
}

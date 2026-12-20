import editIcon from '@material-symbols/svg-400/outlined/edit.svg?raw'
import type { Member } from '~/features/members/model/member'
import {
    MEMBER_FIELDS,
    type MemberField,
    type MemberFieldKey,
} from '~/features/members/model/member-field'
import { iconMarkup } from '~/features/shared/model/icon-markup'

/** 基本情報の行。行そのものがその項目の編集の入り口になる。 */
export function MemberFieldList({
    member,
    onEdit,
}: {
    member: Member
    onEdit: (key: MemberFieldKey) => void
}) {
    return (
        <ul className="mt-3">
            {MEMBER_FIELDS.map((field) => (
                <li key={field.key}>
                    <button
                        type="button"
                        onClick={() => onEdit(field.key)}
                        className="flex w-full items-center gap-4 rounded-m3-sm px-3 py-3 text-left transition-colors hover:bg-[color:var(--mtrl-sys-color-surface-container-high)] focus-visible:bg-[color:var(--mtrl-sys-color-surface-container-high)] focus-visible:outline-none"
                    >
                        <span className="w-32 shrink-0 text-sm font-bold text-admin-muted-foreground">
                            {field.label}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-bold">
                            {shownValue(field, member)}
                        </span>
                        <span
                            aria-hidden
                            className="inline-flex size-5 shrink-0 text-admin-muted-foreground [&_svg]:size-5 [&_svg]:fill-current"
                            dangerouslySetInnerHTML={{ __html: iconMarkup(editIcon) }}
                        />
                        <span className="sr-only">{field.label}を編集</span>
                    </button>
                </li>
            ))}
        </ul>
    )
}

/** 選択肢を持つ項目は、内部の値ではなく画面に出すラベルで見せる。 */
function shownValue(field: MemberField, member: Member): string {
    const value = field.value(member)
    return field.options?.find((option) => option.value === value)?.label ?? value
}

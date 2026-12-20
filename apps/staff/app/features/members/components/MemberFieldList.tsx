import chevronRightIcon from '@material-symbols/svg-400/outlined/chevron_right.svg?raw'
import { List, ListItem } from 'material/react'
import { useRef, type ComponentRef } from 'react'
import type { Member } from '~/features/members/model/member'
import {
    findMemberField,
    MEMBER_FIELDS,
    type MemberField,
    type MemberFieldKey,
} from '~/features/members/model/member-field'
import { iconMarkup } from '~/features/shared/model/icon-markup'

/**
 * 基本情報の一覧。行を選ぶとその項目だけ編集できる。
 * M3 の List は選択を追跡するときだけ行を操作可能にするため、
 * 単一選択にして、押したあとは選択状態を残さない。
 */
export function MemberFieldList({
    member,
    onEdit,
}: {
    member: Member
    onEdit: (key: MemberFieldKey) => void
}) {
    const listRef = useRef<ComponentRef<typeof List>>(null)

    return (
        <List
            ref={listRef}
            className="mt-2"
            variant="segmented"
            tone="surface-container"
            aria-label="基本情報"
            onActivate={(event) => {
                const field = findMemberField(String(event.detail.value))
                if (listRef.current) listRef.current.values = []
                if (field) onEdit(field.key)
            }}
        >
            {MEMBER_FIELDS.map((field) => (
                <ListItem
                    key={field.key}
                    value={field.key}
                    headline={field.label}
                    supportingText={shownValue(field, member)}
                    trailingIcon={iconMarkup(chevronRightIcon)}
                />
            ))}
        </List>
    )
}

/** 選択肢を持つ項目は、内部の値ではなく画面に出すラベルで見せる。 */
function shownValue(field: MemberField, member: Member): string {
    const value = field.value(member)
    return field.options?.find((option) => option.value === value)?.label ?? value
}

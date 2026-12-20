import { List, ListItem } from 'material/react'
import type { Member } from '~/features/members/model/member'
import { formatDate } from '~/features/shared/lib/format'

/** 利用状況の一覧。参照だけなので、行を選んでも何も起きない。 */
export function MemberUsageList({ member }: { member: Member }) {
    const rows = [
        { label: '登録日', value: formatDate(member.registeredAt) },
        {
            label: '最終予約日',
            value: member.lastReservedAt ? formatDate(member.lastReservedAt) : '—',
        },
        { label: '予約回数', value: `${member.reservationCount}回` },
    ]

    return (
        <List
            className="mt-2"
            variant="segmented"
            tone="surface-container"
            aria-label="利用状況"
            selection="none"
        >
            {rows.map((row) => (
                <ListItem
                    key={row.label}
                    value={row.label}
                    headline={row.label}
                    supportingText={row.value}
                />
            ))}
        </List>
    )
}

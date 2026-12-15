import { List, ListItem } from 'material/react'
import type { Role } from '~/features/settings/model/role'

type RoleListProps = {
    roles: readonly Role[]
    selectedRoleId: string | null
    countOf: (roleId: string) => number
    onSelect: (roleId: string) => void
}

export function RoleList({ roles, selectedRoleId, countOf, onSelect }: RoleListProps) {
    return (
        <List
            selection="single"
            value={selectedRoleId ?? undefined}
            aria-label="ロール一覧"
            onChange={(event) => {
                const next = event.detail.value
                if (next) onSelect(next)
            }}
        >
            {roles.map((role) => (
                <ListItem
                    key={role.id}
                    value={role.id}
                    headline={role.name}
                    supportingText={role.description}
                    trailingText={`${countOf(role.id)}名`}
                />
            ))}
        </List>
    )
}

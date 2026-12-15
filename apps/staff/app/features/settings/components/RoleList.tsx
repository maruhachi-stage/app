import type { Role } from '~/features/settings/model/role'

type RoleListProps = {
    roles: readonly Role[]
    selectedRoleId: string | null
    countOf: (roleId: string) => number
    onSelect: (roleId: string) => void
}

export function RoleList({ roles, selectedRoleId, countOf, onSelect }: RoleListProps) {
    return (
        <ul className="grid gap-2">
            {roles.map((role) => {
                const selected = role.id === selectedRoleId
                return (
                    <li key={role.id}>
                        <button
                            type="button"
                            aria-pressed={selected}
                            onClick={() => onSelect(role.id)}
                            className={`flex w-full items-center justify-between gap-3 rounded-md border px-4 py-3 text-left transition ${selected ? 'border-admin-primary bg-admin-primary text-admin-primary-foreground' : 'border-admin-border bg-admin-surface hover:bg-admin-muted'}`}
                        >
                            <span className="min-w-0">
                                <span className="block font-bold">{role.name}</span>
                                <span
                                    className={`mt-0.5 block truncate text-xs ${selected ? 'opacity-70' : 'text-admin-muted-foreground'}`}
                                >
                                    {role.description}
                                </span>
                            </span>
                            <span className="shrink-0 text-sm">{countOf(role.id)}名</span>
                        </button>
                    </li>
                )
            })}
        </ul>
    )
}

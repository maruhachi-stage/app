import { Button } from 'material/react'
import { SelectField } from '~/features/shared/components/FormFields'
import { StatusBadge, type StatusTone } from '~/features/shared/components/StatusBadge'
import { Table, td, th } from '~/features/shared/components/Table'
import {
    ADMIN_ACCOUNT_STATUS_LABELS,
    type AdminAccount,
    type AdminAccountStatus,
    type Role,
} from '~/features/settings/model/role'
import { formatDateTime } from '~/features/shared/lib/format'

type AdminAccountTableProps = {
    accounts: readonly AdminAccount[]
    roles: readonly Role[]
    onChangeRole: (accountId: string, roleId: string) => void
    onToggleDisabled: (accountId: string) => void
    onResendInvite: (account: AdminAccount) => void
}

const STATUS_TONE: Record<AdminAccountStatus, StatusTone> = {
    active: 'success',
    invited: 'warning',
    disabled: 'default',
}

export function AdminAccountTable({
    accounts,
    roles,
    onChangeRole,
    onToggleDisabled,
    onResendInvite,
}: AdminAccountTableProps) {
    const roleOptions = roles.map((role) => ({ value: role.id, label: role.name }))
    return (
        <Table label="管理者アカウント">
            <thead>
                <tr>
                    <th className={th}>メールアドレス</th>
                    <th className={th}>ロール</th>
                    <th className={th}>最終ログイン</th>
                    <th className={th}>状態</th>
                    <th className={`${th} text-right`}>操作</th>
                </tr>
            </thead>
            <tbody>
                {accounts.map((account) => (
                    <tr key={account.id}>
                        <td className={`${td} font-bold`}>{account.email}</td>
                        <td className={td}>
                            <SelectField
                                ariaLabel={`${account.email}のロール`}
                                value={account.roleId}
                                disabled={account.status === 'disabled'}
                                options={roleOptions}
                                onChange={(roleId) => onChangeRole(account.id, roleId)}
                                className="w-40"
                            />
                        </td>
                        <td className={`${td} whitespace-nowrap`}>
                            {account.lastLoginAt ? formatDateTime(account.lastLoginAt) : '—'}
                        </td>
                        <td className={td}>
                            <StatusBadge tone={STATUS_TONE[account.status]}>
                                {ADMIN_ACCOUNT_STATUS_LABELS[account.status]}
                            </StatusBadge>
                        </td>
                        <td className={`${td} text-right`}>
                            {account.status === 'invited' ? (
                                <Button
                                    variant="text"
                                    size="s"
                                    onClick={() => onResendInvite(account)}
                                >
                                    招待を再送
                                </Button>
                            ) : (
                                <Button
                                    variant="text"
                                    size="s"
                                    onClick={() => onToggleDisabled(account.id)}
                                >
                                    {account.status === 'disabled' ? '有効化' : '無効化'}
                                </Button>
                            )}
                        </td>
                    </tr>
                ))}
                {accounts.length === 0 && (
                    <tr>
                        <td colSpan={5} className="py-10 text-center text-admin-muted-foreground">
                            該当する管理者がいません
                        </td>
                    </tr>
                )}
            </tbody>
        </Table>
    )
}

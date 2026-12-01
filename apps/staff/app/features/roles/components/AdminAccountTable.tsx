import {
    ADMIN_ACCOUNT_STATUS_LABELS,
    type AdminAccount,
    type AdminAccountStatus,
    type Role,
} from '~/features/roles/domain/role'
import { formatDateTime } from '~/lib/format'

type AdminAccountTableProps = {
    accounts: readonly AdminAccount[]
    roles: readonly Role[]
    onChangeRole: (accountId: string, roleId: string) => void
    onToggleDisabled: (accountId: string) => void
    onResendInvite: (account: AdminAccount) => void
}

export function AdminAccountTable({
    accounts,
    roles,
    onChangeRole,
    onToggleDisabled,
    onResendInvite,
}: AdminAccountTableProps) {
    return (
        <div className="admin-table-wrap">
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>名前</th>
                        <th>メールアドレス</th>
                        <th>ロール</th>
                        <th>最終ログイン</th>
                        <th>状態</th>
                        <th className="text-right">操作</th>
                    </tr>
                </thead>
                <tbody>
                    {accounts.map((account) => (
                        <tr key={account.id}>
                            <td className="font-bold whitespace-nowrap">{account.name}</td>
                            <td>{account.email}</td>
                            <td>
                                <select
                                    aria-label={`${account.name}のロール`}
                                    value={account.roleId}
                                    disabled={account.status === 'disabled'}
                                    onChange={(event) =>
                                        onChangeRole(account.id, event.target.value)
                                    }
                                    className="input h-9 w-40 px-2 text-sm disabled:opacity-50"
                                >
                                    {roles.map((role) => (
                                        <option key={role.id} value={role.id}>
                                            {role.name}
                                        </option>
                                    ))}
                                </select>
                            </td>
                            <td className="whitespace-nowrap">
                                {account.lastLoginAt ? formatDateTime(account.lastLoginAt) : '—'}
                            </td>
                            <td>
                                <StatusBadge status={account.status} />
                            </td>
                            <td className="text-right">
                                {account.status === 'invited' ? (
                                    <button
                                        type="button"
                                        onClick={() => onResendInvite(account)}
                                        className="secondary-button h-8 px-3 text-xs whitespace-nowrap"
                                    >
                                        招待を再送
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => onToggleDisabled(account.id)}
                                        className="secondary-button h-8 px-3 text-xs whitespace-nowrap"
                                    >
                                        {account.status === 'disabled' ? '有効化' : '無効化'}
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                    {accounts.length === 0 && (
                        <tr>
                            <td
                                colSpan={6}
                                className="py-10 text-center text-admin-muted-foreground"
                            >
                                該当する管理者がいません
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    )
}

const BADGE_CLASSES: Record<AdminAccountStatus, string> = {
    active: 'bg-admin-muted text-admin-foreground',
    invited: 'bg-admin-accent text-admin-accent-foreground',
    disabled: 'border border-admin-border text-admin-muted-foreground',
}

function StatusBadge({ status }: { status: AdminAccountStatus }) {
    return (
        <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${BADGE_CLASSES[status]}`}
        >
            {ADMIN_ACCOUNT_STATUS_LABELS[status]}
        </span>
    )
}

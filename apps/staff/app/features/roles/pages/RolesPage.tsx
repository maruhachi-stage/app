import { FiPlus } from 'react-icons/fi'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { Notice } from '~/components/ui/Notice'
import { PageHeader, SectionHeader } from '~/components/ui/PageHeader'
import { AdminAccountTable } from '~/features/roles/components/AdminAccountTable'
import { PermissionTable } from '~/features/roles/components/PermissionTable'
import { RoleList } from '~/features/roles/components/RoleList'
import { countAccountsByRole } from '~/features/roles/model/role'
import { useRoleSettings } from '~/features/roles/hooks/useRoleSettings'
import { MOCK_NOTICE } from '~/features/shared/model/mock-notice'

export function RolesPage() {
    const settings = useRoleSettings()
    const { selectedRole, permissions, notify } = settings

    const header = (
        <PageHeader
            title="ロール管理"
            actions={
                <button
                    type="button"
                    onClick={() => notify(`管理者の招待は未実装です。${MOCK_NOTICE}`)}
                    className="primary-button"
                >
                    <FiPlus />
                    管理者を招待
                </button>
            }
        />
    )

    if (settings.loading)
        return (
            <>
                {header}
                <LoadingMessage />
            </>
        )
    if (settings.error)
        return (
            <>
                {header}
                <ErrorMessage message={settings.error} onRetry={settings.reload} />
            </>
        )

    return (
        <>
            {header}
            <Notice message={settings.notice} onClose={() => notify('')} />

            <div className="grid gap-8 lg:grid-cols-[270px_minmax(0,1fr)]">
                <section aria-labelledby="role-list-title">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 id="role-list-title" className="text-base font-bold">
                            ロール一覧
                        </h2>
                        <button
                            type="button"
                            onClick={() => notify(`ロールの追加は未実装です。${MOCK_NOTICE}`)}
                            className="secondary-button h-8 px-3 text-xs"
                        >
                            <FiPlus />
                            追加
                        </button>
                    </div>
                    <RoleList
                        roles={settings.roles}
                        selectedRoleId={selectedRole?.id ?? null}
                        countOf={(roleId) => countAccountsByRole(settings.accounts, roleId)}
                        onSelect={settings.selectRole}
                    />
                </section>

                {selectedRole && permissions && (
                    <section>
                        <SectionHeader title={`「${selectedRole.name}」の権限`} />
                        <PermissionTable
                            roleName={selectedRole.name}
                            permissions={permissions}
                            onToggle={settings.toggle}
                        />
                        <div className="mt-4 flex justify-end gap-3">
                            <button
                                type="button"
                                disabled={!settings.permissionsChanged}
                                onClick={settings.resetPermissions}
                                className="secondary-button"
                            >
                                元に戻す
                            </button>
                            <button
                                type="button"
                                disabled={!settings.permissionsChanged}
                                onClick={settings.savePermissions}
                                className="primary-button"
                            >
                                権限を保存
                            </button>
                        </div>
                    </section>
                )}
            </div>

            <section className="mt-12">
                <SectionHeader
                    title="管理者アカウント"
                    actions={
                        <label className="w-full sm:w-72">
                            <span className="sr-only">メールアドレスで検索</span>
                            <input
                                type="search"
                                value={settings.accountQuery}
                                onChange={(event) => settings.setAccountQuery(event.target.value)}
                                placeholder="メールアドレスで検索"
                                className="input h-10"
                            />
                        </label>
                    }
                />
                <AdminAccountTable
                    accounts={settings.visibleAccounts}
                    roles={settings.roles}
                    onChangeRole={settings.changeAccountRole}
                    onToggleDisabled={settings.toggleAccountDisabled}
                    onResendInvite={(account) =>
                        notify(`${account.email} へ招待メールを再送しました。${MOCK_NOTICE}`)
                    }
                />
            </section>
        </>
    )
}

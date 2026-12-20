import addIcon from '@material-symbols/svg-400/outlined/add.svg?raw'
import { Button } from 'material/react'
import { useNavigate } from 'react-router'
import { ErrorMessage, LoadingMessage } from '~/components/ui/AsyncState'
import { AdminAccountTable } from '~/features/settings/components/AdminAccountTable'
import { PermissionTable } from '~/features/settings/components/PermissionTable'
import { RoleList } from '~/features/settings/components/RoleList'
import { countAccountsByRole } from '~/features/settings/model/role'
import { useSettings } from '~/features/settings/hooks/useSettings'
import { AppCard } from '~/features/shared/components/AppCard'
import { Feedback } from '~/features/shared/components/Feedback'
import { SearchField } from '~/features/shared/components/FormFields'
import { PageHeader, SectionHeader } from '~/features/shared/components/PageHeader'
import { iconMarkup } from '~/features/shared/model/icon-markup'
import { MOCK_NOTICE } from '~/features/shared/model/mock-notice'

export function SettingsPage() {
    const navigate = useNavigate()
    const settings = useSettings()
    const { selectedRole, permissions, notify } = settings

    const header = (
        <PageHeader
            title="設定"
            actions={
                <>
                    <Button variant="tonal" onClick={() => navigate('/screens')}>
                        スクリーン・座席
                    </Button>
                    <Button
                        variant="filled"
                        icon={iconMarkup(addIcon)}
                        onClick={() => notify(`管理者の招待は未実装です。${MOCK_NOTICE}`)}
                    >
                        管理者を招待
                    </Button>
                </>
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
            <Feedback message={settings.notice} onClose={() => notify('')} />

            <div className="grid gap-8 lg:grid-cols-[270px_minmax(0,1fr)]">
                <section aria-labelledby="role-list-title">
                    <SectionHeader
                        id="role-list-title"
                        title="ロール一覧"
                        actions={
                            <Button
                                variant="text"
                                size="s"
                                icon={iconMarkup(addIcon)}
                                onClick={() => notify(`ロールの追加は未実装です。${MOCK_NOTICE}`)}
                            >
                                追加
                            </Button>
                        }
                    />
                    <AppCard className="p-2">
                        <RoleList
                            roles={settings.roles}
                            selectedRoleId={selectedRole?.id ?? null}
                            countOf={(roleId) => countAccountsByRole(settings.accounts, roleId)}
                            onSelect={settings.selectRole}
                        />
                    </AppCard>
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
                            <Button
                                variant="text"
                                disabled={!settings.permissionsChanged}
                                onClick={settings.resetPermissions}
                            >
                                元に戻す
                            </Button>
                            <Button
                                variant="filled"
                                disabled={!settings.permissionsChanged}
                                onClick={settings.savePermissions}
                            >
                                権限を保存
                            </Button>
                        </div>
                    </section>
                )}
            </div>

            <section className="mt-12">
                <SectionHeader
                    title="管理者アカウント"
                    actions={
                        <div className="w-full sm:w-72">
                            <SearchField
                                value={settings.accountQuery}
                                onChange={settings.setAccountQuery}
                                placeholder="メールアドレスで検索"
                                ariaLabel="メールアドレスで検索"
                            />
                        </div>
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

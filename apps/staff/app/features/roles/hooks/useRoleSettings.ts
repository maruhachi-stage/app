import { useCallback, useEffect, useMemo, useState } from 'react'
import { getRoleSettings } from '~/features/roles/api/get-role-settings'
import {
    filterAccounts,
    isSameMatrix,
    togglePermission,
    type AdminAccount,
    type PermissionAction,
    type PermissionFeature,
    type PermissionMatrix,
    type Role,
} from '~/features/roles/model/role'
import { MOCK_NOTICE } from '~/features/shared/model/mock-notice'

function toErrorMessage(cause: unknown): string {
    return cause instanceof Error ? cause.message : 'ロール情報の読み込みに失敗しました'
}

export function useRoleSettings() {
    const [roles, setRoles] = useState<Role[]>([])
    const [accounts, setAccounts] = useState<AdminAccount[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null)
    const [drafts, setDrafts] = useState<Record<string, PermissionMatrix>>({})
    const [accountQuery, setAccountQuery] = useState('')
    const [notice, setNotice] = useState('')

    // effect から同期的に setState しないよう、取得結果は then/catch のコールバックで反映する。
    // 初期値が loading=true / error='' なので、mount 時に loading / error を戻す必要はない。
    const fetchRoleSettings = useCallback(
        () =>
            getRoleSettings()
                .then((settings) => {
                    setRoles(settings.roles)
                    setAccounts(settings.accounts)
                    setDrafts({})
                    setSelectedRoleId((current) => current ?? settings.roles[0]?.id ?? null)
                })
                .catch((cause) => setError(toErrorMessage(cause)))
                .finally(() => setLoading(false)),
        [],
    )

    useEffect(() => {
        void fetchRoleSettings()
    }, [fetchRoleSettings])

    // 利用者操作による再読み込みは、読み込み中の表示に戻してから取得をやり直す
    const reload = useCallback(async () => {
        setLoading(true)
        setError('')
        await fetchRoleSettings()
    }, [fetchRoleSettings])

    const selectedRole = roles.find((role) => role.id === selectedRoleId) ?? null
    const permissions = selectedRole ? (drafts[selectedRole.id] ?? selectedRole.permissions) : null
    const permissionsChanged =
        !!selectedRole && !!permissions && !isSameMatrix(permissions, selectedRole.permissions)

    function toggle(feature: PermissionFeature, action: PermissionAction) {
        if (!selectedRole || !permissions) return
        const next = togglePermission(permissions, feature, action)
        setDrafts((current) => ({ ...current, [selectedRole.id]: next }))
    }

    function resetPermissions() {
        if (!selectedRole) return
        const roleId = selectedRole.id
        setDrafts((current) => {
            const next = { ...current }
            delete next[roleId]
            return next
        })
    }

    function savePermissions() {
        if (!selectedRole || !permissions) return
        setRoles((current) =>
            current.map((role) => (role.id === selectedRole.id ? { ...role, permissions } : role)),
        )
        resetPermissions()
        setNotice(`「${selectedRole.name}」の権限を更新しました。${MOCK_NOTICE}`)
    }

    function changeAccountRole(accountId: string, roleId: string) {
        setAccounts((current) =>
            current.map((account) => (account.id === accountId ? { ...account, roleId } : account)),
        )
    }

    function toggleAccountDisabled(accountId: string) {
        setAccounts((current) =>
            current.map((account) =>
                account.id === accountId
                    ? { ...account, status: account.status === 'disabled' ? 'active' : 'disabled' }
                    : account,
            ),
        )
    }

    const visibleAccounts = useMemo(
        () => filterAccounts(accounts, accountQuery),
        [accounts, accountQuery],
    )

    return {
        loading,
        error,
        reload,
        roles,
        accounts,
        selectedRole,
        selectRole: setSelectedRoleId,
        permissions,
        permissionsChanged,
        toggle,
        resetPermissions,
        savePermissions,
        accountQuery,
        setAccountQuery,
        visibleAccounts,
        changeAccountRole,
        toggleAccountDisabled,
        notice,
        notify: setNotice,
    }
}

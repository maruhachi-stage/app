/** ロール管理画面の型と業務ルール（Figma のロール管理画面に合わせる）。 */

export const PERMISSION_FEATURES = [
    { key: 'works', label: '映画・演劇管理' },
    { key: 'users', label: 'ユーザ管理' },
    { key: 'reservations', label: '予約管理' },
    { key: 'screenSchedules', label: 'スクリーン予定管理' },
    { key: 'merchandise', label: '物販在庫' },
    { key: 'sales', label: '売上管理' },
    { key: 'pricing', label: '料金設定' },
    { key: 'roles', label: 'ロール管理' },
] as const

export type PermissionFeature = (typeof PERMISSION_FEATURES)[number]['key']

export const PERMISSION_ACTIONS = [
    { key: 'view', label: '閲覧' },
    { key: 'edit', label: '登録・編集' },
    { key: 'delete', label: '削除' },
] as const

export type PermissionAction = (typeof PERMISSION_ACTIONS)[number]['key']

export type FeaturePermission = Record<PermissionAction, boolean>
export type PermissionMatrix = Record<PermissionFeature, FeaturePermission>

export type Role = {
    id: string
    name: string
    description: string
    permissions: PermissionMatrix
}

export type AdminAccountStatus = 'active' | 'invited' | 'disabled'

export type AdminAccount = {
    id: string
    name: string
    email: string
    roleId: string
    lastLoginAt: string | null
    status: AdminAccountStatus
}

export const ADMIN_ACCOUNT_STATUS_LABELS: Record<AdminAccountStatus, string> = {
    active: '有効',
    invited: '招待中',
    disabled: '無効',
}

/**
 * 権限を1つ切り替える。閲覧できない機能は編集・削除もできないため、
 * 閲覧を外すと編集・削除も外れ、編集・削除を付けると閲覧も付く。
 */
export function togglePermission(
    matrix: PermissionMatrix,
    feature: PermissionFeature,
    action: PermissionAction,
): PermissionMatrix {
    const current = matrix[feature]
    const enabled = !current[action]
    let next: FeaturePermission
    if (action === 'view') {
        next = enabled ? { ...current, view: true } : { view: false, edit: false, delete: false }
    } else {
        next = { ...current, [action]: enabled, view: enabled ? true : current.view }
    }
    return { ...matrix, [feature]: next }
}

export function isSameMatrix(a: PermissionMatrix, b: PermissionMatrix): boolean {
    return PERMISSION_FEATURES.every(({ key }) =>
        PERMISSION_ACTIONS.every((action) => a[key][action.key] === b[key][action.key]),
    )
}

/** ロールごとの人数。無効化したアカウントは数えない。 */
export function countAccountsByRole(accounts: readonly AdminAccount[], roleId: string): number {
    return accounts.filter((account) => account.roleId === roleId && account.status !== 'disabled')
        .length
}

const normalize = (value: string) => value.replace(/\s+/g, '').toLowerCase()

/** 名前・メールアドレスの部分一致で絞り込む。 */
export function filterAccounts(accounts: readonly AdminAccount[], query: string): AdminAccount[] {
    const keyword = normalize(query)
    if (!keyword) return [...accounts]
    return accounts.filter(
        (account) =>
            normalize(account.name).includes(keyword) || normalize(account.email).includes(keyword),
    )
}

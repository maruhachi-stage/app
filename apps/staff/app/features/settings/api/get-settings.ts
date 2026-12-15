import type { AdminAccount, Role } from '~/features/settings/model/role'
import { mockAdminAccounts, mockRoles } from '~/features/settings/mock/settings'

export type SettingsData = {
    roles: Role[]
    accounts: AdminAccount[]
}

/**
 * ロール一覧と管理者アカウント一覧を取得する。API（#83）ができるまではダミーデータを返す。
 * API に差し替えるときは、このファイルだけを `apiRequest` を使う実装に置き換える。
 */
export async function getSettings(): Promise<SettingsData> {
    return structuredClone({ roles: [...mockRoles], accounts: [...mockAdminAccounts] })
}

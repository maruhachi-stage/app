import { describe, expect, it } from 'vitest'
import {
    countAccountsByRole,
    filterAccounts,
    isSameMatrix,
    PERMISSION_FEATURES,
    togglePermission,
    type AdminAccount,
    type PermissionMatrix,
} from '~/features/settings/model/role'

const emptyMatrix = Object.fromEntries(
    PERMISSION_FEATURES.map(({ key }) => [key, { view: false, edit: false }]),
) as PermissionMatrix

const account = (id: string, roleId: string, status: AdminAccount['status']): AdminAccount => ({
    id,
    email: `${id}@maruhachi.example`,
    roleId,
    lastLoginAt: null,
    status,
})

describe('togglePermission', () => {
    it('編集を付けると閲覧も付く', () => {
        const next = togglePermission(emptyMatrix, 'works', 'edit')
        expect(next.works).toEqual({ view: true, edit: true })
    })

    it('閲覧を外すと編集も外れる', () => {
        const full = { ...emptyMatrix, works: { view: true, edit: true } }
        expect(togglePermission(full, 'works', 'view').works).toEqual({ view: false, edit: false })
    })

    it('編集を外しても閲覧はそのまま', () => {
        const full = { ...emptyMatrix, sales: { view: true, edit: true } }
        expect(togglePermission(full, 'sales', 'edit').sales).toEqual({ view: true, edit: false })
    })

    it('元の権限表は変更しない', () => {
        togglePermission(emptyMatrix, 'roles', 'view')
        expect(emptyMatrix.roles.view).toBe(false)
    })
})

describe('isSameMatrix', () => {
    it('1か所でも違えば false', () => {
        expect(isSameMatrix(emptyMatrix, emptyMatrix)).toBe(true)
        expect(isSameMatrix(emptyMatrix, togglePermission(emptyMatrix, 'users', 'view'))).toBe(
            false,
        )
    })
})

describe('countAccountsByRole', () => {
    it('招待中は数え、無効は数えない', () => {
        const accounts = [
            account('a', 'counter', 'active'),
            account('b', 'counter', 'invited'),
            account('c', 'counter', 'disabled'),
            account('d', 'manager', 'active'),
        ]
        expect(countAccountsByRole(accounts, 'counter')).toBe(2)
    })
})

describe('filterAccounts', () => {
    it('メールアドレスで絞り込む', () => {
        const accounts = [account('sato', 'x', 'active'), account('suzuki', 'x', 'active')]
        expect(filterAccounts(accounts, 'SUZUKI@').map((x) => x.id)).toEqual(['suzuki'])
        expect(filterAccounts(accounts, '').map((x) => x.id)).toEqual(['sato', 'suzuki'])
    })
})

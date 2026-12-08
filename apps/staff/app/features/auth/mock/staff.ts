import { STAFF_PERMISSIONS, type AuthenticatedStaff } from '~/features/auth/domain/staff'

/** モック画面のログイン中ユーザー（#83 で認証方式が決まったら `useStaffAuth` の値に戻す）。 */
export const MOCK_STAFF: AuthenticatedStaff = {
    id: 1,
    userId: 'admin',
    displayName: '山田 太郎',
    role: {
        id: 1,
        key: 'admin',
        name: '管理者',
        permissions: Object.values(STAFF_PERMISSIONS),
    },
}

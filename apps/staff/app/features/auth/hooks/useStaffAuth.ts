import { createContext, useContext } from 'react'
import type { AuthenticatedStaff } from '~/features/auth/domain/staff'

export type StaffAuthContextValue = {
    staff: AuthenticatedStaff | null
    loading: boolean
    refresh: () => Promise<AuthenticatedStaff | null>
    setAuthenticatedStaff: (staff: AuthenticatedStaff | null) => void
    logout: () => Promise<void>
}

export const StaffAuthContext = createContext<StaffAuthContextValue | null>(null)

/** ログイン中スタッフのセッション。Provider の外で呼ぶと例外になる。 */
export function useStaffAuth() {
    const context = useContext(StaffAuthContext)
    if (!context) throw new Error('useStaffAuth must be used within StaffAuthProvider')
    return context
}

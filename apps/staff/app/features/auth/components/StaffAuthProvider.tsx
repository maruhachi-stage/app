import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { getCurrentStaff, logout as logoutRequest } from '~/features/auth/api/staff-auth'
import type { AuthenticatedStaff } from '~/features/auth/domain/staff'
import { StaffAuthContext } from '~/features/auth/hooks/useStaffAuth'

export function StaffAuthProvider({ children }: { children: ReactNode }) {
    const [staff, setStaff] = useState<AuthenticatedStaff | null>(null)
    const [loading, setLoading] = useState(false)

    const refresh = useCallback(async () => {
        setLoading(true)
        try {
            const current = await getCurrentStaff()
            setStaff(current)
            return current
        } catch {
            setStaff(null)
            return null
        } finally {
            setLoading(false)
        }
    }, [])

    const logout = useCallback(async () => {
        try {
            await logoutRequest()
        } finally {
            setStaff(null)
        }
    }, [])

    return (
        <StaffAuthContext.Provider
            value={{ staff, loading, refresh, setAuthenticatedStaff: setStaff, logout }}
        >
            {children}
        </StaffAuthContext.Provider>
    )
}

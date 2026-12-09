// Application: 認証状態のContextと参照hook
import { createContext, useContext } from 'react'
import type { AuthState } from '~/features/auth/api/auth'

export type AuthContextValue = {
    auth: AuthState
    setAuth: (auth: AuthState) => void
}

export const AuthContext = createContext<AuthContextValue>({
    auth: { authenticated: false },
    setAuth: () => {},
})

export function useAuth() {
    return useContext(AuthContext)
}

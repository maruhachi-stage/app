// auth featureの公開API（他feature・routes・rootからはこのindexを経由する）

export { getAuthState, safeRedirect } from '~/features/auth/api/auth'
export type { AuthState } from '~/features/auth/api/auth'
export { AuthContext, useAuth } from '~/features/auth/hooks/useAuth'
export type { AuthContextValue } from '~/features/auth/hooks/useAuth'

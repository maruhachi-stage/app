import { Navigate } from 'react-router'

/** トップはダッシュボードへリダイレクトする（概要はトップに統合）。 */
export default function HomeRoute() {
    return <Navigate to="/dashboard" replace />
}

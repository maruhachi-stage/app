// Presentation: 公開設定（/config）のContext Provider
import { useEffect, useState, type ReactNode } from 'react'
import { apiFetch } from '~/lib/api-client'
import { AppConfigContext, type AppConfig } from '~/features/shared/hooks/useAppConfig'

export function ConfigProvider({ children }: { children: ReactNode }) {
    const [config, setConfig] = useState<AppConfig | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let mounted = true
        apiFetch<AppConfig>('/config')
            .then((data) => {
                if (mounted) {
                    setConfig(data)
                    setLoading(false)
                }
            })
            .catch((err) => {
                if (mounted) {
                    setError(err.message || 'Failed to load config')
                    setLoading(false)
                }
            })
        return () => {
            mounted = false
        }
    }, [])

    return (
        <AppConfigContext.Provider value={{ config, loading, error }}>
            {children}
        </AppConfigContext.Provider>
    )
}

// Application: 公開設定（/config）のContextと参照hook
import { createContext, useContext } from 'react'

export type AppConfig = {
    tickets: {
        type: string
        label: string
        price: number
    }[]
}

export type AppConfigContextValue = {
    config: AppConfig | null
    loading: boolean
    error: string | null
}

export const AppConfigContext = createContext<AppConfigContextValue>({
    config: null,
    loading: true,
    error: null,
})

export function useAppConfig() {
    return useContext(AppConfigContext)
}

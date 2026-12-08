/**
 * 公開環境設定。`app/config/` に置けるのは env だけなので、公開できる設定はここへ集約する。
 * API prefix switch. Staff endpoints live under /api/v1, while a few legacy
 * endpoints still live under /api. `VITE_API_VERSION` selects the prefix to use.
 */
export const API_PREFIXES = {
    legacy: '/api',
    v1: '/api/v1',
} as const

export type ApiVersion = keyof typeof API_PREFIXES

function resolveApiVersion(value: unknown): ApiVersion {
    return value === 'legacy' || value === 'v1' ? value : 'v1'
}

export const apiVersion = resolveApiVersion(import.meta.env.VITE_API_VERSION)
export const apiPrefix = API_PREFIXES[apiVersion]

export function apiPath(path: string): string {
    return `${apiPrefix}/${path.replace(/^\/+/, '')}`
}

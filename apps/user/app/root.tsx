import {
    isRouteErrorResponse,
    Links,
    Meta,
    Outlet,
    Scripts,
    ScrollRestoration,
    useNavigation,
} from 'react-router'

import { useState, useEffect } from 'react'

import Loading from '~/components/ui/Loading'

import type { Route } from './+types/root'
import '~/app.css'
import { getAuthState } from '~/features/auth/api/auth'
import type { AuthState } from '~/features/auth/api/auth'
import { AuthContext } from '~/features/auth/hooks/useAuth'
import { ConfigProvider } from '~/features/shared/components/ConfigProvider'
import { useMinimumVisible } from '~/features/shared/hooks/useMinimumVisible'
import { ThemeContext, useTheme } from '~/features/shared/lib/theme'
import { CartProvider } from '~/features/product/components/CartProvider'

// ローディングの最低表示時間(ms)。短時間の遷移でちらつかせない。
const MIN_LOADING_MS = 500

export const links: Route.LinksFunction = () => [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
    },
    {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap',
    },
]

export function Layout() {
    const [auth, setAuth] = useState<AuthState>({ authenticated: false })
    const { theme, setTheme } = useTheme()

    const navigation = useNavigation()
    const showLoading = useMinimumVisible(navigation.state === 'loading', MIN_LOADING_MS)

    useEffect(() => {
        getAuthState().then(setAuth)
    }, [])

    return (
        <AuthContext.Provider value={{ auth, setAuth }}>
            <CartProvider>
                <ConfigProvider>
                    <html lang="ja" data-theme={theme} suppressHydrationWarning>
                        <head>
                            <meta charSet="utf-8" />
                            <meta
                                name="viewport"
                                content="width=device-width, initial-scale=1, viewport-fit=cover"
                            />
                            <meta
                                name="apple-mobile-web-app-status-bar-style"
                                content="black-translucent"
                            />
                            <Meta />
                            <Links />
                        </head>
                        <body className="selection:bg-primary/30 selection:text-primary-foreground antialiased">
                            {/* 追加 */}
                            {showLoading && <Loading />}

                            <ThemeContext.Provider value={{ theme, setTheme }}>
                                <Outlet />
                            </ThemeContext.Provider>

                            <ScrollRestoration />
                            <Scripts />
                        </body>
                    </html>
                </ConfigProvider>
            </CartProvider>
        </AuthContext.Provider>
    )
}

export default function App() {
    return <Outlet />
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
    let message = 'Oops!'
    let details = 'An unexpected error occurred.'
    let stack: string | undefined

    if (isRouteErrorResponse(error)) {
        message = error.status === 404 ? '404' : 'Error'
        details =
            error.status === 404
                ? 'The requested page could not be found.'
                : error.statusText || details
    } else if (import.meta.env.DEV && error && error instanceof Error) {
        details = error.message
        stack = error.stack
    }

    return (
        <main className="pt-16 p-4 container mx-auto">
            <h1>{message}</h1>
            <p>{details}</p>
            {stack && (
                <pre className="w-full p-4 overflow-x-auto">
                    <code>{stack}</code>
                </pre>
            )}
        </main>
    )
}

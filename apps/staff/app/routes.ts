import { type RouteConfig, index, layout, route } from '@react-router/dev/routes'

export default [
    route('login', 'routes/login.tsx'),
    layout('routes/staff.tsx', [
        // トップはダッシュボードへリダイレクトする
        index('routes/home.tsx'),
        route('dashboard', 'routes/dashboard.tsx'),
        route('seat-layouts', 'routes/seat-layouts.tsx'),
        // パスは menu の定義に合わせる
        route('works', 'routes/contents.tsx'),
        route('screen-schedules', 'routes/screen-schedules.tsx'),
        route('reservations', 'routes/reservations.tsx'),
        route('merchandise', 'routes/inventory.tsx'),
        route('sales', 'routes/sales.tsx'),
        route('pricing', 'routes/pricing.tsx'),
        route('roles', 'routes/roles.tsx'),
        route('users', 'routes/users.tsx'),
    ]),
] satisfies RouteConfig

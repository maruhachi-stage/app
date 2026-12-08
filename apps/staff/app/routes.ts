import { type RouteConfig, index, layout, route } from '@react-router/dev/routes'
export default [
    route('login', 'routes/login.tsx'),
    layout('routes/staff.tsx', [
        index('routes/home.tsx'),
        route('coming-soon/:menuKey', 'routes/coming-soon.tsx'),
        route('users', 'routes/users.tsx'),
        route('roles', 'routes/roles.tsx'),
        route('pricing', 'routes/pricing.tsx'),
        // 劇場運営系の画面。パスは admin-menu の定義に合わせる
        route('works', 'routes/contents.tsx'),
        route('screen-schedules', 'routes/screen-schedules.tsx'),
        route('reservations', 'routes/reservations.tsx'),
        route('merchandise', 'routes/inventory.tsx'),
        route('sales', 'routes/sales.tsx'),
        // 既存画面。トップのタイルには無いため URL 直接指定で開く（扱いは #84 で決める）
        route('dashboard', 'routes/dashboard.tsx'),
        route('seat-layouts', 'routes/seat-layouts.tsx'),
    ]),
] satisfies RouteConfig

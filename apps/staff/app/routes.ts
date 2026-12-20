import { type RouteConfig, index, layout, route } from '@react-router/dev/routes'

export default [
    route('login', 'routes/login.tsx'),
    layout('routes/staff.tsx', [
        // トップはダッシュボードへリダイレクトする
        index('routes/home.tsx'),
        route('dashboard', 'routes/dashboard.tsx'),
        route('screens', 'routes/screens.tsx'),
        // パスは menu の定義に合わせる
        route('stages', 'routes/stages.tsx'),
        route('stages/:code', 'routes/stage-detail.tsx'),
        route('schedules', 'routes/schedules.tsx'),
        route('reservations', 'routes/reservations.tsx'),
        route('merchandise', 'routes/merchandise.tsx'),
        route('food', 'routes/food.tsx'),
        route('sales', 'routes/sales.tsx'),
        route('pricing', 'routes/pricing.tsx'),
        route('settings', 'routes/settings.tsx'),
        route('members', 'routes/members.tsx'),
        route('members/:id', 'routes/member-detail.tsx'),
    ]),
] satisfies RouteConfig

import { type RouteConfig, index, layout, route } from '@react-router/dev/routes'
export default [
    route('login', 'routes/login.tsx'),
    layout('routes/staff.tsx', [
        index('routes/dashboard.tsx'),
        route('seat-layouts', 'routes/seat-layouts.tsx'),
        route('contents', 'routes/contents.tsx'),
        route('screen-schedules', 'routes/screen-schedules.tsx'),
        route('reservations', 'routes/reservations.tsx'),
        route('inventory', 'routes/inventory.tsx'),
        route('sales', 'routes/sales.tsx'),
    ]),
] satisfies RouteConfig

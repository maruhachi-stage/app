/**
 * トップのタイルとパンくずで使う管理メニュー。並び順と名称は Figma のトップ画面に合わせる。
 * 画面を実装したら `available` を true にし、`app/routes.ts` に同じ path のルートを追加する。
 */
export type AdminMenuItem = {
    key: string
    label: string
    path: string
    available: boolean
}

export const ADMIN_MENU = [
    { key: 'works', label: '映画・演劇管理', path: '/works', available: false },
    { key: 'users', label: 'ユーザ管理', path: '/users', available: false },
    { key: 'reservations', label: '予約管理', path: '/reservations', available: false },
    {
        key: 'screen-schedules',
        label: 'スクリーン予定管理',
        path: '/screen-schedules',
        available: false,
    },
    { key: 'merchandise', label: '物販在庫', path: '/merchandise', available: false },
    { key: 'sales', label: '売上管理', path: '/sales', available: false },
    { key: 'pricing', label: '料金設定', path: '/pricing', available: false },
    { key: 'roles', label: 'ロール管理', path: '/roles', available: false },
] as const satisfies readonly AdminMenuItem[]

export type AdminMenuKey = (typeof ADMIN_MENU)[number]['key']

export function findAdminMenu(key: string): AdminMenuItem | undefined {
    return ADMIN_MENU.find((item) => item.key === key)
}

/** 未実装の画面はプレースホルダへ遷移させる。 */
export function adminMenuHref(item: AdminMenuItem): string {
    return item.available ? item.path : `/coming-soon/${item.key}`
}

/**
 * トップのタイルとパンくずで使う管理メニュー。並び順と名称は Figma のトップ画面に合わせる。
 * 画面を実装したら `available` を true にし、`app/routes.ts` に同じ path のルートを追加する。
 */
export type MenuItem = {
    key: string
    label: string
    path: string
    available: boolean
}

export const MENU_ITEMS = [
    { key: 'works', label: '映画・演劇管理', path: '/works', available: true },
    { key: 'users', label: 'ユーザ管理', path: '/users', available: true },
    { key: 'reservations', label: '予約管理', path: '/reservations', available: true },
    {
        key: 'screen-schedules',
        label: 'スクリーン予定管理',
        path: '/screen-schedules',
        available: true,
    },
    { key: 'merchandise', label: '物販在庫', path: '/merchandise', available: true },
    { key: 'sales', label: '売上管理', path: '/sales', available: true },
    { key: 'pricing', label: '料金設定', path: '/pricing', available: true },
    { key: 'roles', label: 'ロール管理', path: '/roles', available: true },
] as const satisfies readonly MenuItem[]

export type MenuItemKey = (typeof MENU_ITEMS)[number]['key']

export function findMenuItem(key: string): MenuItem | undefined {
    return MENU_ITEMS.find((item) => item.key === key)
}

/** 未実装の画面はプレースホルダへ遷移させる。 */
export function menuHref(item: MenuItem): string {
    return item.available ? item.path : `/coming-soon/${item.key}`
}

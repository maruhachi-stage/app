/**
 * 画面の一覧。ナビとトップのリンクで共有し、名称の二重管理を避ける。
 * 画面を追加したらここへ1行足し、`app/routes.ts` に同じ path のルートを登録する。
 */
export type MenuItem = {
    key: string
    label: string
    path: string
}

export const MENU_ITEMS = [
    { key: 'works', label: '映画・演劇管理', path: '/works' },
    { key: 'users', label: 'ユーザ管理', path: '/users' },
    { key: 'reservations', label: '予約管理', path: '/reservations' },
    { key: 'screen-schedules', label: 'スクリーン予定管理', path: '/screen-schedules' },
    { key: 'merchandise', label: '物販在庫', path: '/merchandise' },
    { key: 'sales', label: '売上管理', path: '/sales' },
    { key: 'pricing', label: '料金設定', path: '/pricing' },
    { key: 'roles', label: 'ロール管理', path: '/roles' },
] as const satisfies readonly MenuItem[]

export type MenuItemKey = (typeof MENU_ITEMS)[number]['key']

export function findMenuItem(key: string): MenuItem | undefined {
    return MENU_ITEMS.find((item) => item.key === key)
}

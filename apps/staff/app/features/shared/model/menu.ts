/**
 * 画面の一覧。ナビと名称を共有し、名前の二重管理を避ける。
 * 画面を追加したらここへ1行足し、`app/routes.ts` に同じ path のルートを登録する。
 */
export type MenuItem = {
    key: string
    label: string
    path: string
}

export const MENU_ITEMS = [
    { key: 'stages', label: 'ステージ', path: '/stages' },
    { key: 'members', label: '会員', path: '/members' },
    { key: 'reservations', label: '予約', path: '/reservations' },
    { key: 'schedules', label: 'スケジュール', path: '/schedules' },
    { key: 'merchandise', label: '物販', path: '/merchandise' },
    { key: 'food', label: '飲食', path: '/food' },
    { key: 'sales', label: '売上', path: '/sales' },
    { key: 'pricing', label: '料金', path: '/pricing' },
    { key: 'settings', label: '設定', path: '/settings' },
] as const satisfies readonly MenuItem[]

export type MenuItemKey = (typeof MENU_ITEMS)[number]['key']

export function findMenuItem(key: string): MenuItem | undefined {
    return MENU_ITEMS.find((item) => item.key === key)
}

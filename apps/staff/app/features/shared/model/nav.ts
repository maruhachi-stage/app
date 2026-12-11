import { STAFF_PERMISSIONS, can, type AuthenticatedStaff } from '~/features/auth/model/staff'
import { MENU_ITEMS, type MenuItem, type MenuItemKey } from './menu'

/**
 * サイドバーのアイコン。model では React コンポーネントを持たず、
 * 表示側（`NavIcon.tsx` は React、`nav-icon-markup.ts` は文字列）で変換する。
 */
export type NavIconKey =
    | 'dashboard'
    | 'ticket'
    | 'group'
    | 'stage'
    | 'calendar'
    | 'store'
    | 'food'
    | 'payments'
    | 'settings'

export type NavItem = {
    key: string
    label: string
    path: string
    icon: NavIconKey
    /** この項目の前に区切り線を出す。項目が非表示なら区切りも出ない。 */
    separatorBefore?: boolean
    /** この権限を持つロールだけに表示する。未指定は全員に表示。 */
    permission?: string
}

function findMenu(key: MenuItemKey): MenuItem {
    const item = MENU_ITEMS.find((menu) => menu.key === key)
    if (!item) throw new Error(`menu に ${key} がありません`)
    return item
}

/** メニューの名称・パスをそのまま使う（名称の二重管理を避ける）。 */
function fromMenu(key: MenuItemKey, icon: NavIconKey): NavItem {
    const item = findMenu(key)
    return { key: item.key, label: item.label, path: item.path, icon }
}

/** サイドバーの並び。画面を追加したらここへ1行足す。 */
export const NAV_ITEMS: readonly NavItem[] = [
    {
        key: 'dashboard',
        label: 'ダッシュボード',
        path: '/dashboard',
        icon: 'dashboard',
    },
    fromMenu('reservations', 'ticket'),
    fromMenu('members', 'group'),
    fromMenu('stages', 'stage'),
    fromMenu('schedules', 'calendar'),
    fromMenu('merchandise', 'store'),
    fromMenu('food', 'food'),
    fromMenu('sales', 'payments'),
    {
        ...fromMenu('settings', 'settings'),
        separatorBefore: true,
        permission: STAFF_PERMISSIONS.accountsManage,
    },
]

/** キーからナビ項目を引く（レールの選択イベントをパスへ戻すとき）。 */
export function findNavItemByKey(key: string): NavItem | undefined {
    return NAV_ITEMS.find((item) => item.key === key)
}

/** そのスタッフのロールで表示してよい項目だけを返す。 */
export function visibleNavItems(staff: AuthenticatedStaff | null): readonly NavItem[] {
    return NAV_ITEMS.filter((item) => !item.permission || can(staff, item.permission))
}

/**
 * 現在のパスからナビ項目を引く。直接 URL を開いた場合も、
 * `/stages/123` のような配下のパスでも親の項目が選ばれるようにする。
 */
export function findNavItemByPath(pathname: string): NavItem | undefined {
    const exact = NAV_ITEMS.find((item) => item.path === pathname)
    if (exact) return exact
    return NAV_ITEMS.find((item) => item.path !== '/' && pathname.startsWith(`${item.path}/`))
}

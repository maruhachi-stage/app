import { STAFF_PERMISSIONS, can, type AuthenticatedStaff } from '~/features/auth/model/staff'
import { MENU_ITEMS, type MenuItem, type MenuItemKey } from './menu'

/**
 * サイドバーのアイコン。model では React コンポーネントを持たず、
 * 表示側（`features/shared/components/NavIcon.tsx`）でアイコンへ変換する。
 */
export type NavIconKey =
    | 'home'
    | 'dashboard'
    | 'seat-layout'
    | 'film'
    | 'calendar'
    | 'reservation'
    | 'package'
    | 'sales'
    | 'pricing'
    | 'role'
    | 'user'

export type NavItem = {
    key: string
    label: string
    /** 折りたたみ時のレールでも切れない短い名前。 */
    railLabel: string
    path: string
    icon: NavIconKey
    /** この権限を持つロールだけに表示する。未指定は全員に表示。 */
    permission?: string
}

function findMenu(key: MenuItemKey): MenuItem {
    const item = MENU_ITEMS.find((menu) => menu.key === key)
    if (!item) throw new Error(`menu に ${key} がありません`)
    return item
}

/** トップのタイルと同じ名称・パスを使う（名称の二重管理を避ける）。 */
function fromMenu(key: MenuItemKey, icon: NavIconKey, railLabel: string): NavItem {
    const item = findMenu(key)
    return { key: item.key, label: item.label, railLabel, path: item.path, icon }
}

/** サイドバーの並び。画面を追加したらここへ1行足す。 */
export const NAV_ITEMS: readonly NavItem[] = [
    { key: 'top', label: 'トップ', railLabel: 'トップ', path: '/dashboard', icon: 'home' },
    {
        key: 'seat-layouts',
        label: '座席レイアウト',
        railLabel: '座席',
        path: '/seat-layouts',
        icon: 'seat-layout',
    },
    fromMenu('works', 'film', '作品'),
    fromMenu('screen-schedules', 'calendar', '上映'),
    fromMenu('reservations', 'reservation', '予約'),
    fromMenu('merchandise', 'package', '物販'),
    fromMenu('sales', 'sales', '売上'),
    fromMenu('pricing', 'pricing', '料金'),
    {
        ...fromMenu('roles', 'role', 'ロール'),
        permission: STAFF_PERMISSIONS.accountsManage,
    },
    fromMenu('users', 'user', 'ユーザ'),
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
 * `/works/123` のような配下のパスでも親の項目が選ばれるようにする。
 */
export function findNavItemByPath(pathname: string): NavItem | undefined {
    const exact = NAV_ITEMS.find((item) => item.path === pathname)
    if (exact) return exact
    return NAV_ITEMS.find((item) => item.path !== '/' && pathname.startsWith(`${item.path}/`))
}

import type { AuthenticatedStaff } from '~/features/auth/model/staff'

/** ログイン後のレイアウトが Outlet で子ルートへ渡すコンテキスト */
export type AppLayoutContext = { staff: AuthenticatedStaff }

/**
 * 複数 feature で共有する公開 API。feature からは必ず `~/features/shared` 経由で参照する。
 */

export { formatDate, formatDateTime, formatYen } from './lib/format'
export { ADMIN_MENU, adminMenuHref, findAdminMenu } from './model/admin-menu'
export type { AdminMenuItem, AdminMenuKey } from './model/admin-menu'
export { MOCK_NOTICE } from './model/mock-notice'
export { staffApiPaths } from './model/staff-api-paths'
export type { StaffOverview, StaffScreen } from './model/staff-screen'

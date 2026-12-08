import type { ThemeMode } from '~/providers/ThemeProvider'

/**
 * Figma の管理画面はダークテーマだけなので、当面はダークに固定する。
 * `null` にするとヘッダーのテーマ切り替えが表示され、利用者の選択（localStorage）に戻る。
 */
export const FIXED_THEME_MODE: ThemeMode | null = 'dark'

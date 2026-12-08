// 複数featureとapp/components配下で共有する技術的・表示上の共通処理の公開API

// 日付整形（JST固定）
export {
    formatDateJst,
    formatJst,
    formatTimeJst,
    getNext7Days,
    jstDateLabel,
    todayJst,
} from '~/features/shared/lib/date'

// テーマ（Context と切り替えhook）
export { ThemeContext, useTheme, useThemeContext } from '~/features/shared/lib/theme'
export type { Theme } from '~/features/shared/lib/theme'

// サイト固有の定数
export { AppConfig } from '~/features/shared/lib/app-config'

// 公開設定（/config）のContextと参照hook
export { AppConfigContext, useAppConfig } from '~/features/shared/hooks/useAppConfig'

// 最低表示時間を満たすまで true を返すhook（ちらつき防止）
export { useMinimumVisible } from '~/features/shared/hooks/useMinimumVisible'

// 公開設定（/config）の取得
export { ConfigProvider } from '~/features/shared/components/ConfigProvider'

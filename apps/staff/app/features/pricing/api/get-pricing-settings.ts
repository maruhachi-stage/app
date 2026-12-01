import type { PricingSettings } from '~/features/pricing/domain/pricing'
import { mockPricingSettings } from '~/features/pricing/mock/pricing'

/**
 * 料金設定を取得する。料金 API（#83）ができるまではダミーデータを返す。
 * API に差し替えるときは、このファイルだけを `apiRequest` を使う実装に置き換える。
 */
export async function getPricingSettings(): Promise<PricingSettings> {
    return structuredClone(mockPricingSettings)
}

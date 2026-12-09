import type { Stage } from '~/features/stages/model/stage'
import { eventItems } from './events'
import { movieItems } from './movies'
import { playItems } from './plays'

/**
 * ステージ（作品）のモック。種別ごとのファイルをまとめる。
 * 日付は 2026-12-09 時点で状態と整合。件数はページネーション確認用に 24 件。
 */
export const stageItems: Stage[] = [...movieItems, ...playItems, ...eventItems]

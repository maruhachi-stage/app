import { IconButton } from 'material/react'
import type { MouseEvent } from 'react'
import { ACTION_ICON_MARKUP } from '~/features/shared/model/nav-icon-markup'

const FADE = 'transition-opacity duration-200 ease-out'

/**
 * サイドバー上部。56px のスロットを共有し、展開中は「丸」を表示して
 * ホバー / フォーカス時だけ開閉ボタンに入れ替える。折りたたみ時は常にボタン。
 * 文字は常に描画したままフェードさせ、幅のアニメーション中に飛び出さないようにする。
 */
export function SidebarHeader({
    expanded,
    onToggle,
}: {
    expanded: boolean
    onToggle: (event: MouseEvent<HTMLElement>) => void
}) {
    return (
        <div className="relative flex items-center gap-2.5 overflow-hidden pt-2 pb-1 pl-5">
            <div className="relative grid size-14 flex-none place-items-center">
                <span
                    className={`pointer-events-none absolute grid size-11 place-items-center ${FADE} ${
                        expanded
                            ? 'opacity-100 group-hover:opacity-0 group-focus-within:opacity-0'
                            : 'opacity-0'
                    }`}
                    aria-hidden
                >
                    <img
                        src="/brand/logo-mark-white.png"
                        alt=""
                        className="size-10 object-contain"
                    />
                </span>
                <IconButton
                    variant="standard"
                    className={`[--mtrl-app-bar-icon-button-size:56px] relative ${FADE} ${
                        expanded
                            ? 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                            : 'opacity-100'
                    }`}
                    aria-label={expanded ? 'メニューをたたむ' : 'メニューを開く'}
                    icon={ACTION_ICON_MARKUP.menu}
                    onClick={onToggle}
                />
            </div>
            <span
                className={`pointer-events-none absolute top-1/2 left-[86px] flex -translate-y-1/2 flex-col leading-tight whitespace-nowrap ${FADE} ${
                    expanded ? 'opacity-100 delay-300' : 'opacity-0'
                }`}
            >
                <span className="text-[0.6875rem] font-black tracking-[0.18em] text-admin-foreground/45 uppercase">
                    maruhachi
                </span>
                <span className="truncate text-base font-black text-admin-foreground/90">
                    スタッフ
                </span>
            </span>
        </div>
    )
}

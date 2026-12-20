import moreVertIcon from '@material-symbols/svg-400/outlined/more_vert.svg?raw'
import { IconButton, Menu, MenuItem } from 'material/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { iconMarkup } from '~/features/shared/model/icon-markup'
import { stageDetailPath } from '~/features/stages/model/stage-detail'
import type { Stage } from '~/features/stages/model/stage'

/** 一覧の行末メニュー。詳細で詳細ページへ、削除は確認ダイアログへ渡す。 */
export function StageRowMenu({ stage, onDelete }: { stage: Stage; onDelete: () => void }) {
    const [open, setOpen] = useState(false)
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)
    const navigate = useNavigate()

    return (
        <>
            <span ref={setAnchor} className="inline-flex">
                <IconButton
                    icon={iconMarkup(moreVertIcon)}
                    aria-label="操作メニュー"
                    onClick={() => setOpen(true)}
                />
            </span>
            <Menu
                anchor={anchor ?? undefined}
                open={open}
                position="bottom-end"
                aria-label="操作メニュー"
                onClose={() => setOpen(false)}
                onSelect={(event) => {
                    if (event.detail.value === 'detail') navigate(stageDetailPath(stage))
                    if (event.detail.value === 'delete') onDelete()
                    setOpen(false)
                }}
            >
                <MenuItem value="detail" label="詳細" />
                <MenuItem value="delete" label="削除" />
            </Menu>
        </>
    )
}

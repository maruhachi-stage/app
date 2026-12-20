import deleteIcon from '@material-symbols/svg-400/outlined/delete.svg?raw'
import infoIcon from '@material-symbols/svg-400/outlined/info.svg?raw'
import moreVertIcon from '@material-symbols/svg-400/outlined/more_vert.svg?raw'
import { IconButton, Menu, MenuItem } from 'material/react'
import { useRef, useState, type ComponentRef } from 'react'
import { useMenuDangerStyle } from '~/features/shared/hooks/useMenuDangerStyle'
import { iconMarkup } from '~/features/shared/model/icon-markup'

/** 一覧の行末メニュー。詳細ページへの移動と削除を呼び出し元へ渡す。 */
export function MemberRowMenu({
    onDetail,
    onDelete,
}: {
    onDetail: () => void
    onDelete: () => void
}) {
    const [open, setOpen] = useState(false)
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)
    const menuRef = useRef<ComponentRef<typeof Menu>>(null)
    useMenuDangerStyle(menuRef)

    return (
        <>
            {/* 行クリックで詳細が開くため、メニュー操作は行へ伝えない */}
            <span
                ref={setAnchor}
                className="inline-flex"
                onClick={(event) => event.stopPropagation()}
            >
                <IconButton
                    icon={iconMarkup(moreVertIcon)}
                    aria-label="操作メニュー"
                    onClick={() => setOpen(true)}
                />
            </span>
            <Menu
                ref={menuRef}
                anchor={anchor ?? undefined}
                open={open}
                position="bottom-end"
                aria-label="操作メニュー"
                onClose={() => setOpen(false)}
                onSelect={(event) => {
                    const value = event.detail.value
                    setOpen(false)
                    if (value === 'detail') onDetail()
                    if (value === 'delete') onDelete()
                }}
            >
                <MenuItem value="detail" label="詳細" icon={iconMarkup(infoIcon)} />
                <MenuItem divider />
                <MenuItem value="delete" label="削除" icon={iconMarkup(deleteIcon)} />
            </Menu>
        </>
    )
}

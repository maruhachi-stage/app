import moreVertIcon from '@material-symbols/svg-400/outlined/more_vert.svg?raw'
import { IconButton, Menu, MenuItem } from 'material/react'
import { useState } from 'react'
import { iconMarkup } from '~/features/shared/model/icon-markup'

/** 一覧の行末メニュー。詳細・編集・削除を呼び出し元へ渡す。 */
export function MemberRowMenu({
    onDetail,
    onEdit,
    onDelete,
}: {
    onDetail: () => void
    onEdit: () => void
    onDelete: () => void
}) {
    const [open, setOpen] = useState(false)
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)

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
                anchor={anchor ?? undefined}
                open={open}
                position="bottom-end"
                aria-label="操作メニュー"
                onClose={() => setOpen(false)}
                onSelect={(event) => {
                    const value = event.detail.value
                    setOpen(false)
                    if (value === 'detail') onDetail()
                    if (value === 'edit') onEdit()
                    if (value === 'delete') onDelete()
                }}
            >
                <MenuItem value="detail" label="詳細" />
                <MenuItem value="edit" label="編集" />
                <MenuItem value="delete" label="削除" />
            </Menu>
        </>
    )
}

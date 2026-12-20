import chevronLeft from '@material-symbols/svg-400/outlined/chevron_left.svg?raw'
import chevronRight from '@material-symbols/svg-400/outlined/chevron_right.svg?raw'
import firstPage from '@material-symbols/svg-400/outlined/first_page.svg?raw'
import lastPage from '@material-symbols/svg-400/outlined/last_page.svg?raw'
import unfoldMore from '@material-symbols/svg-400/outlined/unfold_more.svg?raw'
import { ButtonGroup, ButtonGroupItem, Menu, MenuItem, SplitButton } from 'material/react'
import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { iconMarkup } from '~/features/shared/model/icon-markup'

type PageSizeControlProps = {
    pageSize: number
    options: readonly number[]
    onChange: (size: number) => void
}

/** メニューが持つ、選択中の項目を指定するための API。 */
type SelectableMenu = {
    setSelected?: (value: string) => void
}

/**
 * 要素が内部に持つメニューを取り出す。SplitButton はメニューを symbol キーで
 * 保持しており、外から参照する手段がほかにないため、API を持つものを探す。
 */
function innerMenu(element: HTMLElement | null): SelectableMenu | undefined {
    const api = (element as { component?: Record<symbol, unknown> } | null)?.component
    if (!api) return undefined
    for (const key of Object.getOwnPropertySymbols(api)) {
        const candidate = api[key] as SelectableMenu | undefined
        if (typeof candidate?.setSelected === 'function') return candidate
    }
    return undefined
}

/** 1ページの行数。Split button のメニューから選ぶ。 */
function PageSizeControl({ pageSize, options, onChange }: PageSizeControlProps) {
    const buttonRef = useRef<ComponentRef<typeof SplitButton>>(null)

    return (
        <SplitButton
            ref={buttonRef}
            label={String(pageSize)}
            trailingLabel="Rows per page"
            variant="tonal"
            size="s"
            onOpen={() => innerMenu(buttonRef.current)?.setSelected?.(String(pageSize))}
            onSelect={(event) => {
                const next = event.detail.value
                if (next) onChange(Number(next))
            }}
        >
            {options.map((option) => (
                <MenuItem key={option} value={String(option)} label={String(option)} />
            ))}
        </SplitButton>
    )
}

type PageMenuProps = {
    anchor: HTMLElement | null
    open: boolean
    page: number
    totalPages: number
    onClose: () => void
    onSelect: (page: number) => void
}

/**
 * ページ番号の一覧。選択中のページは Menu が右端のチェックで示す。
 * Menu 側に選択を宣言する属性がないため、開いたときに API で現在ページを渡す。
 */
function PageMenu({ anchor, open, page, totalPages, onClose, onSelect }: PageMenuProps) {
    const menuRef = useRef<ComponentRef<typeof Menu>>(null)
    const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

    useEffect(() => {
        if (!open) return
        const menu = menuRef.current as { component?: SelectableMenu } | null
        menu?.component?.setSelected?.(String(page))
    }, [open, page])

    return (
        <Menu
            ref={menuRef}
            anchor={anchor ?? undefined}
            open={open}
            position="bottom"
            max-height="min(60vh, 20rem)"
            aria-label="ページを選ぶ"
            onClose={onClose}
            onSelect={(event) => {
                const next = Number(event.detail.value)
                if (next > 0) onSelect(next)
                onClose()
            }}
        >
            {pages.map((value) => (
                <MenuItem key={value} value={String(value)} label={String(value)} />
            ))}
        </Menu>
    )
}

type PageNavProps = {
    page: number
    totalPages: number
    onPageChange: (page: number) => void
}

/** 現在ページを挟んだ connected なページ送り。番号を押すとページを選べる。 */
function PageNav({ page, totalPages, onPageChange }: PageNavProps) {
    const [menuOpen, setMenuOpen] = useState(false)
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)

    return (
        <div className="flex-none">
            <div ref={setAnchor}>
                <ButtonGroup
                    kind="connected"
                    selection="none"
                    variant="tonal"
                    size="s"
                    shape="round"
                    aria-label="ページ送り"
                    onAction={(event) => {
                        const index = event.detail.index
                        if (index === 0) onPageChange(1)
                        else if (index === 1) onPageChange(page - 1)
                        else if (index === 2) setMenuOpen((value) => !value)
                        else if (index === 3) onPageChange(page + 1)
                        else if (index === 4) onPageChange(totalPages)
                    }}
                >
                    <ButtonGroupItem
                        value="first"
                        icon={iconMarkup(firstPage)}
                        aria-label="最初へ"
                        disabled={page === 1}
                    />
                    <ButtonGroupItem
                        value="prev"
                        icon={iconMarkup(chevronLeft)}
                        aria-label="前へ"
                        disabled={page === 1}
                    />
                    <ButtonGroupItem
                        value="page"
                        icon={iconMarkup(unfoldMore)}
                        label={String(page)}
                        aria-label={`${page}ページ目。ページを選ぶ`}
                    />
                    <ButtonGroupItem
                        value="next"
                        icon={iconMarkup(chevronRight)}
                        aria-label="次へ"
                        disabled={page === totalPages}
                    />
                    <ButtonGroupItem
                        value="last"
                        icon={iconMarkup(lastPage)}
                        aria-label="最後へ"
                        disabled={page === totalPages}
                    />
                </ButtonGroup>
            </div>
            <PageMenu
                anchor={anchor}
                open={menuOpen}
                page={page}
                totalPages={totalPages}
                onClose={() => setMenuOpen(false)}
                onSelect={(next) => onPageChange(next)}
            />
        </div>
    )
}

type TablePaginationProps = {
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
    onPageSizeChange: (size: number) => void
    pageSizeOptions?: readonly number[]
}

/**
 * M3 のデータテーブル footer。左に行数、右に表示範囲とページ送りを置く。
 */
export function TablePagination({
    page,
    pageSize,
    total,
    onPageChange,
    onPageSizeChange,
    pageSizeOptions = [10, 20, 50],
}: TablePaginationProps) {
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const start = total === 0 ? 0 : (page - 1) * pageSize + 1
    const end = Math.min(page * pageSize, total)

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-admin-muted-foreground">
            <PageSizeControl
                pageSize={pageSize}
                options={pageSizeOptions}
                onChange={onPageSizeChange}
            />
            <div className="flex items-center gap-4">
                <span className="whitespace-nowrap">
                    {start}–{end} of {total}
                </span>
                <PageNav page={page} totalPages={totalPages} onPageChange={onPageChange} />
            </div>
        </div>
    )
}

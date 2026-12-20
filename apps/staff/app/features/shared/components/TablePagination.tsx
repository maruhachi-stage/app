import checkIcon from '@material-symbols/svg-400/outlined/check.svg?raw'
import chevronLeft from '@material-symbols/svg-400/outlined/chevron_left.svg?raw'
import chevronRight from '@material-symbols/svg-400/outlined/chevron_right.svg?raw'
import firstPage from '@material-symbols/svg-400/outlined/first_page.svg?raw'
import lastPage from '@material-symbols/svg-400/outlined/last_page.svg?raw'
import unfoldMore from '@material-symbols/svg-400/outlined/unfold_more.svg?raw'
import { ButtonGroup, ButtonGroupItem, MenuItem, SplitButton } from 'material/react'
import { iconMarkup } from '~/features/shared/model/icon-markup'
import { useFilterPanel } from '~/features/shared/hooks/useFilterPanel'

type PageSizeControlProps = {
    pageSize: number
    options: readonly number[]
    onChange: (size: number) => void
}

/** 1ページの行数。Split button のメニューから選ぶ。 */
function PageSizeControl({ pageSize, options, onChange }: PageSizeControlProps) {
    return (
        <SplitButton
            label={String(pageSize)}
            trailingLabel="Rows per page"
            variant="tonal"
            size="s"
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
    open: boolean
    page: number
    totalPages: number
    onSelect: (page: number) => void
}

/**
 * ページ番号の一覧。数字は左、チェックは右に置き、チェックの枠は
 * 選択していない行でも同じ幅で確保して数字の位置が動かないようにする。
 */
function PageMenu({ open, page, totalPages, onSelect }: PageMenuProps) {
    if (!open) return null

    const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

    return (
        <div
            role="listbox"
            aria-label="ページを選ぶ"
            className="m3e-pop absolute right-0 bottom-full z-20 mb-2 max-h-64 w-fit min-w-28 overflow-y-auto rounded-m3-lg bg-[color:var(--mtrl-sys-color-surface-container-high)] p-1 shadow-2xl"
        >
            {pages.map((value) => (
                <button
                    key={value}
                    type="button"
                    role="option"
                    aria-selected={value === page}
                    onClick={() => onSelect(value)}
                    className="flex w-full items-center gap-6 rounded-m3-sm px-3 py-2 text-left text-sm font-bold transition-colors hover:bg-[color:var(--mtrl-sys-color-surface-container-highest)] focus-visible:bg-[color:var(--mtrl-sys-color-surface-container-highest)] focus-visible:outline-none"
                >
                    <span>{value}</span>
                    <span
                        aria-hidden
                        className="inline-flex size-5 shrink-0 items-center justify-center [&_svg]:size-5 [&_svg]:fill-current"
                        dangerouslySetInnerHTML={{
                            __html: value === page ? iconMarkup(checkIcon) : '',
                        }}
                    />
                </button>
            ))}
        </div>
    )
}

type PageNavProps = {
    page: number
    totalPages: number
    onPageChange: (page: number) => void
}

/** 現在ページを挟んだ connected なページ送り。番号を押すとページを選べる。 */
function PageNav({ page, totalPages, onPageChange }: PageNavProps) {
    const { open, setOpen, rootRef } = useFilterPanel()

    return (
        <div ref={rootRef} className="relative flex-none">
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
                    else if (index === 2) setOpen((value) => !value)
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
            <PageMenu
                open={open}
                page={page}
                totalPages={totalPages}
                onSelect={(next) => {
                    onPageChange(next)
                    setOpen(false)
                }}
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

import chevronLeft from '@material-symbols/svg-400/outlined/chevron_left.svg?raw'
import chevronRight from '@material-symbols/svg-400/outlined/chevron_right.svg?raw'
import firstPage from '@material-symbols/svg-400/outlined/first_page.svg?raw'
import lastPage from '@material-symbols/svg-400/outlined/last_page.svg?raw'
import { ButtonGroup, ButtonGroupItem, MenuItem, SplitButton } from 'material/react'

type TablePaginationProps = {
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
    onPageSizeChange: (size: number) => void
    pageSizeOptions?: readonly number[]
}

/**
 * M3 のデータテーブル footer。行数は Split button（現在値＋メニュー）、
 * ページ送りは connected な Button group で表す。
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
            <div className="flex items-center gap-2">
                <span className="whitespace-nowrap">Rows per page</span>
                <SplitButton
                    label={String(pageSize)}
                    trailingLabel="Rows per page"
                    variant="outlined"
                    size="s"
                    onSelect={(event) => {
                        const next = event.detail.value
                        if (next) onPageSizeChange(Number(next))
                    }}
                >
                    {pageSizeOptions.map((option) => (
                        <MenuItem key={option} value={String(option)} label={String(option)} />
                    ))}
                </SplitButton>
            </div>
            <div className="flex items-center gap-4">
                <span className="whitespace-nowrap">
                    {start}–{end} of {total}
                </span>
                <ButtonGroup
                    kind="connected"
                    selection="none"
                    variant="text"
                    size="s"
                    shape="round"
                    aria-label="ページ送り"
                    onAction={(event) => {
                        const index = event.detail.index
                        if (index === 0) onPageChange(1)
                        else if (index === 1) onPageChange(page - 1)
                        else if (index === 2) onPageChange(page + 1)
                        else if (index === 3) onPageChange(totalPages)
                    }}
                >
                    <ButtonGroupItem
                        value="first"
                        icon={firstPage}
                        aria-label="最初へ"
                        disabled={page === 1}
                    />
                    <ButtonGroupItem
                        value="prev"
                        icon={chevronLeft}
                        aria-label="前へ"
                        disabled={page === 1}
                    />
                    <ButtonGroupItem
                        value="next"
                        icon={chevronRight}
                        aria-label="次へ"
                        disabled={page === totalPages}
                    />
                    <ButtonGroupItem
                        value="last"
                        icon={lastPage}
                        aria-label="最後へ"
                        disabled={page === totalPages}
                    />
                </ButtonGroup>
            </div>
        </div>
    )
}

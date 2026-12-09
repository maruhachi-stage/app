import chevronLeft from '@material-symbols/svg-400/outlined/chevron_left.svg?raw'
import chevronRight from '@material-symbols/svg-400/outlined/chevron_right.svg?raw'
import firstPage from '@material-symbols/svg-400/outlined/first_page.svg?raw'
import lastPage from '@material-symbols/svg-400/outlined/last_page.svg?raw'
import { ButtonGroup, ButtonGroupItem } from 'material/react'
import { iconMarkup } from '~/features/shared/model/icon-markup'

type TablePaginationProps = {
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
}

/**
 * M3 のデータテーブル footer。表示範囲は左、ページ送りは
 * connected な Button group で右に置く。
 */
export function TablePagination({ page, pageSize, total, onPageChange }: TablePaginationProps) {
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const start = total === 0 ? 0 : (page - 1) * pageSize + 1
    const end = Math.min(page * pageSize, total)

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-admin-muted-foreground">
            <span className="whitespace-nowrap">
                {start}–{end} of {total}
            </span>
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
                    else if (index === 2) onPageChange(page + 1)
                    else if (index === 3) onPageChange(totalPages)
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
    )
}

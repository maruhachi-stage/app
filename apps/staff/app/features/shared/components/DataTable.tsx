import arrowDownward from '@material-symbols/svg-400/outlined/arrow_downward.svg?raw'
import arrowUpward from '@material-symbols/svg-400/outlined/arrow_upward.svg?raw'
import type { ReactNode } from 'react'
import { useSyncedScrollers } from '~/features/shared/hooks/useSyncedScrollers'
import { groupRows } from '~/features/shared/model/data-table'

export type DataSortDirection = 'asc' | 'desc'
export type DataColumn<T> = {
    key: string
    header: string
    align?: 'start' | 'end'
    /** 指定するとヘッダーがソート可能になる。 */
    sortKey?: string
    /** grid のトラック幅（例: '96px' / 'minmax(0, 2fr)'）。 */
    width?: string
    render: (row: T) => ReactNode
}

/** サイドバー背景と同じ色。中身側に持たせ、枠は透明にして角を固定する。 */
const CONTENT_BG = 'bg-admin-canvas'
const HIDDEN_SCROLLBAR = '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
const DEFAULT_MIN_WIDTH = 'min-w-[900px]'
/** 角丸はこの枠（固定）に持たせる。中身が横スクロールしても角丸は残る。 */
const FRAME = 'overflow-hidden rounded-m3-lg'

function DataTableHead<T>({
    columns,
    gridTemplate,
    sortKey,
    sortDirection,
    onSortChange,
    dense,
}: {
    columns: readonly DataColumn<T>[]
    gridTemplate: string
    sortKey?: string
    sortDirection: DataSortDirection
    onSortChange?: (key: string) => void
    dense?: boolean
}) {
    return (
        <div
            role="row"
            className={`grid items-center ${dense ? 'gap-2 px-3 py-2.5' : 'gap-4 px-4 py-3'} text-xs font-bold text-admin-muted-foreground ${CONTENT_BG}`}
            style={{ gridTemplateColumns: gridTemplate }}
        >
            {columns.map((column) => {
                const sortable = Boolean(column.sortKey) && Boolean(onSortChange)
                return (
                    <div
                        key={column.key}
                        role="columnheader"
                        className={column.align === 'end' ? 'text-right' : ''}
                    >
                        {sortable ? (
                            <button
                                type="button"
                                onClick={() => onSortChange?.(column.sortKey as string)}
                                className="inline-flex items-center gap-1 hover:text-admin-foreground"
                            >
                                {column.header}
                                {sortKey === column.sortKey && (
                                    <span
                                        aria-hidden
                                        className="inline-block size-4 text-admin-foreground [&_svg]:size-4 [&_svg]:fill-current"
                                        dangerouslySetInnerHTML={{
                                            __html:
                                                sortDirection === 'asc'
                                                    ? arrowUpward
                                                    : arrowDownward,
                                        }}
                                    />
                                )}
                            </button>
                        ) : (
                            column.header
                        )}
                    </div>
                )
            })}
        </div>
    )
}

function DataTableRow<T>({
    columns,
    row,
    gridTemplate,
    dense,
    onRowClick,
}: {
    columns: readonly DataColumn<T>[]
    row: T
    gridTemplate: string
    dense?: boolean
    onRowClick?: (row: T) => void
}) {
    return (
        <div
            role="row"
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={`grid items-center ${dense ? 'gap-2 px-3 py-2.5' : 'gap-4 px-4 py-3.5'} text-sm transition-colors hover:bg-[color:var(--mtrl-sys-color-surface-container-high)] ${onRowClick ? 'cursor-pointer' : ''} ${CONTENT_BG}`}
            style={{ gridTemplateColumns: gridTemplate }}
        >
            {columns.map((column) => (
                <div
                    key={column.key}
                    role="cell"
                    className={column.align === 'end' ? 'text-right' : ''}
                >
                    {column.render(row)}
                </div>
            ))}
        </div>
    )
}

type DataTableProps<T> = {
    columns: readonly DataColumn<T>[]
    rows: readonly T[]
    rowKey: (row: T) => string | number
    /** 表の最小幅。列が多い画面で文字が潰れるのを防ぐ。 */
    minWidthClass?: string
    /** 列が多い表向けに余白と列間を詰める。 */
    dense?: boolean
    /** 行クリック時の処理。ポインター操作向け（キーボード用のボタンはセル側に置く）。 */
    onRowClick?: (row: T) => void
    label?: string
    sortKey?: string
    sortDirection?: DataSortDirection
    onSortChange?: (key: string) => void
    emptyText?: string
    footer?: ReactNode
}

/** ヘッダー・行・footer を固定の角丸枠と横スクロールに分けたデータテーブル。 */
export function DataTable<T>({
    columns,
    rows,
    rowKey,
    minWidthClass = DEFAULT_MIN_WIDTH,
    dense = false,
    onRowClick,
    label = '一覧',
    sortKey,
    sortDirection = 'asc',
    onSortChange,
    emptyText = 'データがありません',
    footer,
}: DataTableProps<T>) {
    const { register, sync } = useSyncedScrollers()
    const gridTemplate = columns.map((column) => column.width ?? 'minmax(0, 1fr)').join(' ')
    const groups = groupRows(rows)

    return (
        <div className="space-y-2" role="table" aria-label={label}>
            <div className={FRAME}>
                <div
                    ref={register}
                    onScroll={(event) => sync(event.currentTarget)}
                    className={`overflow-x-auto ${HIDDEN_SCROLLBAR}`}
                >
                    <div className={minWidthClass}>
                        <DataTableHead
                            columns={columns}
                            gridTemplate={gridTemplate}
                            sortKey={sortKey}
                            sortDirection={sortDirection}
                            onSortChange={onSortChange}
                            dense={dense}
                        />
                    </div>
                </div>
            </div>
            {rows.length === 0 ? (
                <div className={FRAME}>
                    <p
                        className={`px-4 py-16 text-center text-sm text-admin-muted-foreground ${CONTENT_BG}`}
                    >
                        {emptyText}
                    </p>
                </div>
            ) : (
                groups.map((group, groupIndex) => (
                    <div key={`${group.key}-${groupIndex}`} className={FRAME}>
                        <div
                            ref={register}
                            onScroll={(event) => sync(event.currentTarget)}
                            className={`overflow-x-auto ${groupIndex === 0 ? '' : HIDDEN_SCROLLBAR}`}
                        >
                            <div className={`space-y-[2px] ${minWidthClass}`}>
                                {group.rows.map((row) => (
                                    <DataTableRow
                                        key={rowKey(row)}
                                        columns={columns}
                                        row={row}
                                        gridTemplate={gridTemplate}
                                        dense={dense}
                                        onRowClick={onRowClick}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                ))
            )}
            {footer && (
                /* ページ送りのメニューが切れないよう、footer は overflow を掛けない */
                <div className={`rounded-m3-lg p-2 ${CONTENT_BG}`}>{footer}</div>
            )}
        </div>
    )
}

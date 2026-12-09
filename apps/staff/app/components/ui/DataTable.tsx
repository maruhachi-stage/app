import arrowDownward from '@material-symbols/svg-400/outlined/arrow_downward.svg?raw'
import arrowUpward from '@material-symbols/svg-400/outlined/arrow_upward.svg?raw'
import type { ReactNode } from 'react'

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

const SORT_ICON_CLASS =
    'inline-block size-4 text-admin-foreground [&_svg]:size-4 [&_svg]:fill-current'

/** サイドバー背景と同じ色を、テーブルの要素（ヘッダー・行・footer）に使う。 */
const SEGMENT_BG = 'bg-admin-canvas'
/** 単独で置く要素（ヘッダー・footer）の角丸。行はグループ境界だけ丸くする。 */
const STANDALONE_SEGMENT = `rounded-2xl ${SEGMENT_BG}`

/** 連続する同じ groupKey の行をまとめる。 */
function groupRows<T>(
    rows: readonly T[],
    groupKey?: (row: T) => string,
): { key: string; rows: T[] }[] {
    if (!groupKey) return [{ key: 'all', rows: [...rows] }]
    const groups: { key: string; rows: T[] }[] = []
    for (const row of rows) {
        const key = groupKey(row)
        const last = groups[groups.length - 1]
        if (last && last.key === key) last.rows.push(row)
        else groups.push({ key, rows: [row] })
    }
    return groups
}

function DataTableHead<T>({
    columns,
    gridTemplate,
    sortKey,
    sortDirection,
    onSortChange,
}: {
    columns: readonly DataColumn<T>[]
    gridTemplate: string
    sortKey?: string
    sortDirection: DataSortDirection
    onSortChange?: (key: string) => void
}) {
    return (
        <div
            role="row"
            className={`grid items-center gap-4 px-4 py-3 text-xs font-bold text-admin-muted-foreground ${STANDALONE_SEGMENT}`}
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
                                        className={SORT_ICON_CLASS}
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
    firstInGroup,
    lastInGroup,
}: {
    columns: readonly DataColumn<T>[]
    row: T
    gridTemplate: string
    firstInGroup: boolean
    lastInGroup: boolean
}) {
    return (
        <div
            role="row"
            className={`grid items-center gap-4 rounded px-4 py-3.5 text-sm transition-colors hover:bg-[color:var(--mtrl-sys-color-surface-container-high)] ${SEGMENT_BG} ${
                firstInGroup ? 'rounded-t-2xl' : ''
            } ${lastInGroup ? 'rounded-b-2xl' : ''}`}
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
    /** 連続する同じ値を1グループとして繋げる。切れ目で角が丸くなる。 */
    groupKey?: (row: T) => string
    label?: string
    sortKey?: string
    sortDirection?: DataSortDirection
    onSortChange?: (key: string) => void
    emptyText?: string
    footer?: ReactNode
}

/**
 * M3 の List（segmented）の仕組みをデータテーブルに移植したもの。
 * ヘッダー・行・footer はすべて同じ要素（セグメント）として並べ、
 * 連続する同じグループの行は繋げる。切れ目だけ角を丸くする。
 * 狭い幅では横スクロールし、列が潰れないようにする。
 */
export function DataTable<T>({
    columns,
    rows,
    rowKey,
    groupKey,
    label = '一覧',
    sortKey,
    sortDirection = 'asc',
    onSortChange,
    emptyText = 'データがありません',
    footer,
}: DataTableProps<T>) {
    const gridTemplate = columns.map((column) => column.width ?? 'minmax(0, 1fr)').join(' ')
    const groups = groupRows(rows, groupKey)

    return (
        <div className="overflow-x-auto">
            <div className="min-w-[900px] space-y-2" role="table" aria-label={label}>
                <DataTableHead
                    columns={columns}
                    gridTemplate={gridTemplate}
                    sortKey={sortKey}
                    sortDirection={sortDirection}
                    onSortChange={onSortChange}
                />
                {rows.length === 0 ? (
                    <p
                        className={`px-4 py-16 text-center text-sm text-admin-muted-foreground ${STANDALONE_SEGMENT}`}
                    >
                        {emptyText}
                    </p>
                ) : (
                    <div className="space-y-2">
                        {groups.map((group, groupIndex) => (
                            <div
                                key={`${group.key}-${groupIndex}`}
                                role="rowgroup"
                                className="space-y-[2px]"
                            >
                                {group.rows.map((row, index) => (
                                    <DataTableRow
                                        key={rowKey(row)}
                                        columns={columns}
                                        row={row}
                                        gridTemplate={gridTemplate}
                                        firstInGroup={index === 0}
                                        lastInGroup={index === group.rows.length - 1}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                )}
                {footer && <div className={`p-2 ${STANDALONE_SEGMENT}`}>{footer}</div>}
            </div>
        </div>
    )
}

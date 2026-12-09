import moreVertIcon from '@material-symbols/svg-400/outlined/more_vert.svg?raw'
import { IconButton } from 'material/react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { DataTable, type DataColumn } from '~/features/shared/components/DataTable'
import { iconMarkup } from '~/features/shared/model/icon-markup'
import { Badge, PageHeader } from '~/components/ui/ManagementUi'
import { TablePagination } from '~/features/shared/components/TablePagination'
import { StageFilters } from '~/features/stages/components/StageFilters'
import type { StageView } from '~/features/stages/model/stage-view'
import {
    STAGE_STATUS_LABEL,
    STAGE_TYPE_LABEL,
    sortStages,
    stagePeriod,
    type Stage,
    type StageSort,
    type StageStatus,
    type StageType,
} from '~/features/stages/model/stage'

const badgeTone = {
    now_showing: 'success',
    coming_soon: 'warning',
    ended: 'default',
} as const

const PAGE_SIZE = 20

type StagesPageProps = {
    items: readonly Stage[]
}

export function StagesPage({ items }: StagesPageProps) {
    const [query, setQuery] = useState('')
    const [type, setType] = useState<'all' | StageType>('all')
    const [status, setStatus] = useState<'all' | StageStatus>('all')
    const [sortKey, setSortKey] = useState<StageSort>('status')
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(PAGE_SIZE)
    const [view, setView] = useState<StageView>('list')

    const filtered = useMemo(
        () =>
            items.filter(
                (x) =>
                    (!query || `${x.title}${x.reading}`.includes(query)) &&
                    (type === 'all' || x.type === type) &&
                    (status === 'all' || x.status === status),
            ),
        [items, query, type, status],
    )

    const sorted = useMemo(() => sortStages(filtered, sortKey), [filtered, sortKey])

    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
    const currentPage = Math.min(page, totalPages)
    const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize)

    const columns: DataColumn<Stage>[] = [
        {
            key: 'title',
            header: 'タイトル',
            sortKey: 'title',
            width: 'minmax(0, 2fr)',
            render: (x) => (
                <div>
                    <p className="font-bold">{x.title}</p>
                    <p className="text-xs text-admin-muted-foreground">{x.reading}</p>
                </div>
            ),
        },
        {
            key: 'type',
            header: '種別',
            width: '96px',
            render: (x) => STAGE_TYPE_LABEL[x.type],
        },
        {
            key: 'status',
            header: '状態',
            sortKey: 'status',
            width: '120px',
            render: (x) => <Badge tone={badgeTone[x.status]}>{STAGE_STATUS_LABEL[x.status]}</Badge>,
        },
        {
            key: 'duration',
            header: '時間',
            align: 'end',
            width: '88px',
            render: (x) => `${x.durationMin}分`,
        },
        {
            key: 'period',
            header: '公開期間',
            sortKey: 'start',
            width: '200px',
            render: (x) => stagePeriod(x),
        },
        {
            key: 'actions',
            header: '',
            align: 'end',
            width: '56px',
            render: () => <IconButton icon={iconMarkup(moreVertIcon)} aria-label="操作メニュー" />,
        },
    ]

    function resetPage() {
        setPage(1)
    }

    return (
        <div className="space-y-5">
            <PageHeader
                title="ステージ"
                description="上映・公演する作品情報を管理します"
                action={
                    <Link to="/pricing" className="secondary-button">
                        料金
                    </Link>
                }
            />

            <StageFilters
                query={query}
                onQueryChange={(value) => {
                    setQuery(value)
                    resetPage()
                }}
                type={type}
                onTypeChange={(value) => {
                    setType(value)
                    resetPage()
                }}
                status={status}
                onStatusChange={(value) => {
                    setStatus(value)
                    resetPage()
                }}
                sortKey={sortKey}
                onSortChange={(value) => {
                    setSortKey(value)
                    resetPage()
                }}
                view={view}
                onViewChange={setView}
            />

            <DataTable
                columns={columns}
                rows={pageRows}
                rowKey={(x) => x.id}
                label="作品一覧"
                emptyText="該当する作品がありません"
                sortKey={sortKey}
                sortDirection="asc"
                onSortChange={(key) => {
                    setSortKey(key as StageSort)
                    resetPage()
                }}
                footer={
                    <TablePagination
                        page={currentPage}
                        pageSize={pageSize}
                        total={sorted.length}
                        onPageChange={(next) => setPage(next)}
                        onPageSizeChange={(size) => {
                            setPageSize(size)
                            resetPage()
                        }}
                    />
                }
            />
        </div>
    )
}

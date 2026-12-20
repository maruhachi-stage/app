import { Button } from 'material/react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { DataTable, type DataColumn } from '~/features/shared/components/DataTable'
import { Feedback } from '~/features/shared/components/Feedback'
import { PageHeader } from '~/features/shared/components/PageHeader'
import { StatusBadge } from '~/features/shared/components/StatusBadge'
import { TablePagination } from '~/features/shared/components/TablePagination'
import { StageDeleteDialog } from '~/features/stages/components/StageDeleteDialog'
import { StageFilters } from '~/features/stages/components/StageFilters'
import { StageRowMenu } from '~/features/stages/components/StageRowMenu'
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
import type { StageView } from '~/features/stages/model/stage-view'

const badgeTone = {
    now_showing: 'success',
    coming_soon: 'warning',
    ended: 'default',
} as const

const PAGE_SIZE = 20

type StagesPageProps = {
    items: readonly Stage[]
}

/** 一覧の列。行末の削除だけページへ返す。 */
function stageColumns(onDelete: (stage: Stage) => void): DataColumn<Stage>[] {
    return [
        {
            key: 'title',
            header: 'タイトル',
            sortKey: 'title',
            width: 'minmax(0, 2fr)',
            render: (x) => <p className="font-bold">{x.title}</p>,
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
            render: (x) => (
                <StatusBadge tone={badgeTone[x.status]}>{STAGE_STATUS_LABEL[x.status]}</StatusBadge>
            ),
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
            render: (x) => <StageRowMenu stage={x} onDelete={() => onDelete(x)} />,
        },
    ]
}

export function StagesPage({ items }: StagesPageProps) {
    const navigate = useNavigate()
    const [rows, setRows] = useState<readonly Stage[]>(items)
    const [query, setQuery] = useState('')
    const [type, setType] = useState<'all' | StageType>('all')
    const [status, setStatus] = useState<'all' | StageStatus>('all')
    const [sortKey, setSortKey] = useState<StageSort>('status')
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(PAGE_SIZE)
    const [view, setView] = useState<StageView>('list')
    const [pendingDelete, setPendingDelete] = useState<Stage | null>(null)
    const [notice, setNotice] = useState<string | null>(null)

    const filtered = useMemo(
        () =>
            rows.filter(
                (x) =>
                    (!query || x.title.includes(query)) &&
                    (type === 'all' || x.type === type) &&
                    (status === 'all' || x.status === status),
            ),
        [rows, query, type, status],
    )
    const sorted = useMemo(() => sortStages(filtered, sortKey), [filtered, sortKey])

    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
    const currentPage = Math.min(page, totalPages)
    const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    const columns = useMemo(() => stageColumns(setPendingDelete), [])

    function resetPage() {
        setPage(1)
    }

    function confirmDelete() {
        if (!pendingDelete) return
        setRows((current) => current.filter((row) => row.id !== pendingDelete.id))
        setNotice(`「${pendingDelete.title}」を削除しました。`)
        setPendingDelete(null)
    }

    return (
        <div className="space-y-5">
            <PageHeader
                title="ステージ"
                description="上映・公演する作品情報を管理します"
                actions={
                    <>
                        <Button variant="tonal" onClick={() => navigate('/stages/new')}>
                            追加
                        </Button>
                        <Button variant="tonal" onClick={() => navigate('/pricing')}>
                            料金
                        </Button>
                    </>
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

            <StageDeleteDialog
                stage={pendingDelete}
                onCancel={() => setPendingDelete(null)}
                onConfirm={confirmDelete}
            />
            <Feedback message={notice} onClose={() => setNotice(null)} />
        </div>
    )
}

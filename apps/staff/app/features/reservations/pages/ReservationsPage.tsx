import { Button } from 'material/react'
import { useMemo, useState } from 'react'
import type { Reservation } from '~/features/reservations/model/reservation'
import { AppCard, Kpi } from '~/features/shared/components/AppCard'
import { DataTable, type DataColumn } from '~/features/shared/components/DataTable'
import { FilterChips } from '~/features/shared/components/FilterControls'
import { SearchField, SelectField, TextField } from '~/features/shared/components/FormFields'
import { PageHeader } from '~/features/shared/components/PageHeader'
import { StatusBadge } from '~/features/shared/components/StatusBadge'
import { TablePagination } from '~/features/shared/components/TablePagination'

const DEFAULT_PAGE_SIZE = 10

type ReservationsPageProps = { reservations: readonly Reservation[] }

export function ReservationsPage({ reservations }: ReservationsPageProps) {
    const [query, setQuery] = useState('')
    const [date, setDate] = useState('2026-12-01')
    const [work, setWork] = useState('all')
    const [status, setStatus] = useState('すべて')
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
    const rows = useMemo(
        () =>
            reservations.filter(
                (x) =>
                    (status === 'すべて' || x.status === status) &&
                    (!query || Object.values(x).join(' ').includes(query)),
            ),
        [reservations, query, status],
    )
    const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
    const currentPage = Math.min(page, totalPages)
    const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize)

    const columns = useMemo<DataColumn<Reservation>[]>(
        () => [
            { key: 'id', header: '予約番号', width: '112px', render: (x) => x.id },
            {
                key: 'name',
                header: '予約者',
                width: 'minmax(72px, 0.8fr)',
                render: (x) => <span className="font-bold">{x.name}</span>,
            },
            {
                key: 'work',
                header: '作品',
                width: 'minmax(112px, 1.2fr)',
                render: (x) => x.work,
            },
            { key: 'date', header: '日時', width: '140px', render: (x) => x.date },
            { key: 'screen', header: 'スクリーン', width: '84px', render: (x) => x.screen },
            { key: 'seats', header: '座席', width: '96px', render: (x) => x.seats },
            {
                key: 'count',
                header: '枚数',
                align: 'end',
                width: '44px',
                render: (x) => x.count,
            },
            {
                key: 'amount',
                header: '金額',
                align: 'end',
                width: '76px',
                render: (x) => x.amount,
            },
            { key: 'payment', header: '支払', width: '84px', render: (x) => x.payment },
            {
                key: 'status',
                header: 'ステータス',
                width: '92px',
                render: (x) => (
                    <StatusBadge
                        tone={
                            x.status === '確定'
                                ? 'success'
                                : x.status === 'キャンセル'
                                  ? 'danger'
                                  : 'default'
                        }
                    >
                        {x.status}
                    </StatusBadge>
                ),
            },
            {
                key: 'actions',
                header: '',
                align: 'end',
                width: '72px',
                render: () => (
                    <Button variant="text" size="s">
                        詳細
                    </Button>
                ),
            },
        ],
        [],
    )

    return (
        <div className="space-y-5">
            <PageHeader
                title="予約"
                description="予約状況の検索・確認を行います"
                actions={<Button variant="outlined">CSV出力</Button>}
            />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Kpi label="本日の予約" value="24件" />
                <Kpi label="確定" value="18件" />
                <Kpi label="キャンセル" value="2件" />
                <Kpi label="実施回" value="4回" />
            </div>
            <AppCard className="space-y-4 p-4">
                <div className="grid items-end gap-3 md:grid-cols-3">
                    <TextField
                        type="date"
                        label="日付"
                        value={date}
                        onChange={(value) => {
                            setDate(value)
                            setPage(1)
                        }}
                        ariaLabel="日付"
                    />
                    <SelectField
                        label="作品"
                        value={work}
                        onChange={(value) => {
                            setWork(value)
                            setPage(1)
                        }}
                        ariaLabel="作品"
                        options={[
                            { value: 'all', label: 'すべての作品' },
                            { value: '星降る夜の約束', label: '星降る夜の約束' },
                            { value: '名古屋奇譚', label: '名古屋奇譚' },
                        ]}
                    />
                    <SearchField
                        value={query}
                        onChange={(value) => {
                            setQuery(value)
                            setPage(1)
                        }}
                        placeholder="予約番号・電話番号"
                        ariaLabel="予約番号・電話番号で検索"
                    />
                </div>
                <FilterChips
                    value={status}
                    options={['すべて', '確定', 'キャンセル', '実施済'].map((x) => ({
                        value: x,
                        label: x,
                    }))}
                    onChange={(value) => {
                        setStatus(value)
                        setPage(1)
                    }}
                    ariaLabel="ステータスで絞り込む"
                />
            </AppCard>
            <DataTable
                columns={columns}
                rows={pageRows}
                rowKey={(x) => x.id}
                dense
                minWidthClass="min-w-[1088px]"
                label="予約一覧"
                emptyText="該当する予約がありません"
                footer={
                    <TablePagination
                        page={currentPage}
                        pageSize={pageSize}
                        total={rows.length}
                        onPageChange={setPage}
                        onPageSizeChange={(size) => {
                            setPageSize(size)
                            setPage(1)
                        }}
                    />
                }
            />
        </div>
    )
}

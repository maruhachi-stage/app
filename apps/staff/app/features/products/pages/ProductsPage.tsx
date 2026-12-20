import { Button } from 'material/react'
import { useMemo, useState } from 'react'
import type { Product } from '~/features/products/model/product'
import { AppCard, Kpi } from '~/features/shared/components/AppCard'
import { DataTable, type DataColumn } from '~/features/shared/components/DataTable'
import { FilterChips } from '~/features/shared/components/FilterControls'
import { CheckboxField } from '~/features/shared/components/FormFields'
import { PageHeader } from '~/features/shared/components/PageHeader'
import { StatusBadge } from '~/features/shared/components/StatusBadge'
import { TablePagination } from '~/features/shared/components/TablePagination'

const DEFAULT_CATEGORIES = ['パンフレット', 'グッズ', 'アパレル', 'フード', 'ドリンク']
const DEFAULT_PAGE_SIZE = 10

type ProductsPageProps = {
    products: readonly Product[]
    title?: string
    categories?: readonly string[]
}

export function ProductsPage({
    products,
    title = '物販',
    categories = DEFAULT_CATEGORIES,
}: ProductsPageProps) {
    const [category, setCategory] = useState('すべて')
    const [onlyLow, setOnlyLow] = useState(false)
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
    const categoryOptions = ['すべて', ...categories]
    const lowCount = products.filter((product) => product.status === '要発注').length
    const outCount = products.filter((product) => product.status === '在庫切れ').length
    const rows = useMemo(
        () =>
            products.filter(
                (x) =>
                    (category === 'すべて' || x.category === category) &&
                    (!onlyLow || x.status !== '在庫あり'),
            ),
        [products, category, onlyLow],
    )
    const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
    const currentPage = Math.min(page, totalPages)
    const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize)

    const columns = useMemo<DataColumn<Product>[]>(
        () => [
            {
                key: 'code',
                header: '商品コード',
                width: '100px',
                render: (x) => x.code,
            },
            {
                key: 'name',
                header: '商品名',
                width: 'minmax(180px, 1.5fr)',
                render: (x) => <span className="font-bold">{x.name}</span>,
            },
            { key: 'category', header: 'カテゴリ', width: '110px', render: (x) => x.category },
            {
                key: 'price',
                header: '通常価格',
                align: 'end',
                width: '96px',
                render: (x) => x.price,
            },
            { key: 'unit', header: '単価', align: 'end', width: '72px', render: (x) => x.unit },
            { key: 'stock', header: '在庫数', align: 'end', width: '72px', render: (x) => x.stock },
            {
                key: 'reorder',
                header: '発注点',
                align: 'end',
                width: '72px',
                render: (x) => x.reorder,
            },
            {
                key: 'status',
                header: '状態',
                width: '110px',
                render: (x) => (
                    <StatusBadge
                        tone={
                            x.status === '在庫あり'
                                ? 'success'
                                : x.status === '在庫切れ'
                                  ? 'danger'
                                  : 'warning'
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
                width: '140px',
                render: () => (
                    <div className="flex justify-end gap-1">
                        <Button variant="text" size="s">
                            入庫
                        </Button>
                        <Button variant="text" size="s">
                            編集
                        </Button>
                    </div>
                ),
            },
        ],
        [],
    )

    return (
        <div className="space-y-5">
            <PageHeader
                title={title}
                description="商品と在庫数、発注状況を管理します"
                actions={<Button variant="filled">商品を登録</Button>}
            />
            <div className="grid gap-3 md:grid-cols-3">
                <Kpi label="登録商品数" value={`${products.length}商品`} />
                <Kpi label="残りわずか" value={`${lowCount}商品`} />
                <Kpi label="在庫切れ" value={`${outCount}商品`} />
            </div>
            <AppCard className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
                <FilterChips
                    value={category}
                    options={categoryOptions.map((x) => ({ value: x, label: x }))}
                    onChange={(value) => {
                        setCategory(value)
                        setPage(1)
                    }}
                    ariaLabel="カテゴリで絞り込む"
                />
                <CheckboxField
                    checked={onlyLow}
                    onChange={(checked) => {
                        setOnlyLow(checked)
                        setPage(1)
                    }}
                >
                    要発注のみ表示
                </CheckboxField>
            </AppCard>
            <DataTable
                columns={columns}
                rows={pageRows}
                rowKey={(x) => x.code}
                label="商品一覧"
                emptyText="該当する商品がありません"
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

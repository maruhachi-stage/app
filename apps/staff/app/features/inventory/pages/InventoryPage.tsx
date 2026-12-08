import { useMemo, useState } from 'react'
import { Badge, Kpi, PageHeader, TableShell, td, th } from '~/components/ui/ManagementUi'
import type { Product } from '~/features/inventory/domain/product'

type InventoryPageProps = { products: readonly Product[] }

export function InventoryPage({ products }: InventoryPageProps) {
    const [category, setCategory] = useState('すべて')
    const [onlyLow, setOnlyLow] = useState(false)
    const rows = useMemo(
        () =>
            products.filter(
                (x) =>
                    (category === 'すべて' || x.category === category) &&
                    (!onlyLow || x.status !== '在庫あり'),
            ),
        [products, category, onlyLow],
    )
    return (
        <div className="space-y-5">
            <PageHeader
                title="物販在庫"
                description="商品と在庫数、発注状況を管理します"
                action={<button className="primary-button">商品を登録</button>}
            />
            <div className="grid gap-3 md:grid-cols-3">
                <Kpi label="登録商品数" value="48商品" />
                <Kpi label="残りわずか" value="6商品" />
                <Kpi label="在庫切れ" value="2商品" />
            </div>
            <section className="flex flex-col gap-3 rounded-xl border border-admin-border bg-admin-surface p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2">
                    {['すべて', 'パンフレット', 'グッズ', 'アパレル', 'フード', 'ドリンク'].map(
                        (x) => (
                            <button
                                key={x}
                                className={category === x ? 'primary-button' : 'secondary-button'}
                                onClick={() => setCategory(x)}
                            >
                                {x}
                            </button>
                        ),
                    )}
                </div>
                <label className="flex items-center gap-2 text-sm font-black">
                    <input
                        type="checkbox"
                        checked={onlyLow}
                        onChange={(e) => setOnlyLow(e.target.checked)}
                    />
                    要発注のみ表示
                </label>
            </section>
            <TableShell>
                <thead>
                    <tr>
                        {[
                            '商品コード',
                            '商品名',
                            'カテゴリ',
                            '通常価格',
                            '単価',
                            '在庫数',
                            '発注点',
                            '状態',
                            '',
                        ].map((x) => (
                            <th className={th} key={x}>
                                {x}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((x) => (
                        <tr key={x.code}>
                            <td className={td}>{x.code}</td>
                            <td className={td}>{x.name}</td>
                            <td className={td}>{x.category}</td>
                            <td className={td}>{x.price}</td>
                            <td className={td}>{x.unit}</td>
                            <td className={td}>{x.stock}</td>
                            <td className={td}>{x.reorder}</td>
                            <td className={td}>
                                <Badge
                                    tone={
                                        x.status === '在庫あり'
                                            ? 'success'
                                            : x.status === '在庫切れ'
                                              ? 'danger'
                                              : 'warning'
                                    }
                                >
                                    {x.status}
                                </Badge>
                            </td>
                            <td className={td}>
                                <div className="flex gap-2">
                                    <button className="secondary-button">入庫</button>
                                    <button className="secondary-button">編集</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </TableShell>
        </div>
    )
}

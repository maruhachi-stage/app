import { useState } from 'react'
import { Card, Kpi, PageHeader, TableShell, td, th } from '~/components/ui/ManagementUi'
import type { DailySales, SalesTableRow } from '~/features/sales/domain/sales'

type SalesPageProps = {
    dailySales: readonly DailySales[]
    workSales: readonly SalesTableRow[]
    categorySales: readonly SalesTableRow[]
}

export function SalesPage({ dailySales, workSales, categorySales }: SalesPageProps) {
    const [period, setPeriod] = useState('日別')
    const max = Math.max(...dailySales.map((x) => x.ticket + x.goods))
    return (
        <div className="space-y-5">
            <PageHeader
                title="売上管理"
                description="チケット・物販の売上を集計します"
                action={
                    <div className="flex gap-2">
                        <button className="secondary-button">CSV出力</button>
                        {['日別', '月別'].map((x) => (
                            <button
                                key={x}
                                onClick={() => setPeriod(x)}
                                className={period === x ? 'primary-button' : 'secondary-button'}
                            >
                                {x}
                            </button>
                        ))}
                    </div>
                }
            />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Kpi label="総売上" value="¥27,040,000" detail="前期間比 +8.4%" />
                <Kpi label="チケット売上" value="¥20,020,000" />
                <Kpi label="物販売上" value="¥7,020,000" />
                <Kpi label="1日あたり平均" value="¥3,862,857" />
            </div>
            <Card>
                <h2 className="font-black">日別売上</h2>
                <div className="mt-6 flex h-72 items-end gap-3 border-b border-admin-border px-2">
                    {dailySales.map((x) => (
                        <div key={x.date} className="flex h-full flex-1 flex-col justify-end">
                            <div
                                className="flex w-full flex-col justify-end"
                                style={{ height: `${((x.ticket + x.goods) / max) * 88}%` }}
                                title={`${x.date} ¥${(x.ticket + x.goods).toLocaleString()}`}
                            >
                                <div
                                    className="bg-admin-accent"
                                    style={{
                                        height: `${(x.ticket / (x.ticket + x.goods)) * 100}%`,
                                    }}
                                />
                                <div
                                    className="bg-amber-400"
                                    style={{ height: `${(x.goods / (x.ticket + x.goods)) * 100}%` }}
                                />
                            </div>
                            <span className="mt-2 text-center text-xs font-bold text-admin-muted-foreground">
                                {x.date}
                            </span>
                        </div>
                    ))}
                </div>
                <div className="mt-4 flex gap-4 text-xs font-black">
                    <span>
                        <i className="mr-2 inline-block size-3 bg-admin-accent" />
                        チケット
                    </span>
                    <span>
                        <i className="mr-2 inline-block size-3 bg-amber-400" />
                        物販
                    </span>
                </div>
            </Card>
            <div className="grid gap-5 lg:grid-cols-2">
                <TableShell>
                    <thead>
                        <tr>
                            <th className={th}>作品別チケット売上</th>
                            <th className={th}>売上</th>
                            <th className={th}>枚数</th>
                        </tr>
                    </thead>
                    <tbody>
                        {workSales.map((x) => (
                            <tr key={x[0]}>
                                {x.map((v) => (
                                    <td className={td} key={v}>
                                        {v}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </TableShell>
                <TableShell>
                    <thead>
                        <tr>
                            <th className={th}>物販カテゴリ別売上</th>
                            <th className={th}>売上</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categorySales.map((x) => (
                            <tr key={x[0]}>
                                {x.map((v) => (
                                    <td className={td} key={v}>
                                        {v}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </TableShell>
            </div>
        </div>
    )
}

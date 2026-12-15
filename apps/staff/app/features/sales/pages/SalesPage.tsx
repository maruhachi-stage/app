import { Button } from 'material/react'
import { useState } from 'react'
import type { DailySales, SalesTableRow } from '~/features/sales/model/sales'
import { AppCard, Kpi } from '~/features/shared/components/AppCard'
import { SegmentedFilter } from '~/features/shared/components/FilterControls'
import { PageHeader } from '~/features/shared/components/PageHeader'
import { Table, td, th } from '~/features/shared/components/Table'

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
                title="売上"
                description="チケット・物販の売上を集計します"
                actions={
                    <>
                        <Button variant="outlined">CSV出力</Button>
                        <SegmentedFilter
                            value={period}
                            options={[
                                { value: '日別', label: '日別' },
                                { value: '月別', label: '月別' },
                            ]}
                            onChange={setPeriod}
                            ariaLabel="集計期間"
                        />
                    </>
                }
            />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Kpi label="総売上" value="¥27,040,000" detail="前期間比 +8.4%" />
                <Kpi label="チケット売上" value="¥20,020,000" />
                <Kpi label="物販売上" value="¥7,020,000" />
                <Kpi label="1日あたり平均" value="¥3,862,857" />
            </div>
            <AppCard>
                <h2 className="font-black">日別売上</h2>
                <div className="mt-6 flex h-72 items-end gap-3 px-2">
                    {dailySales.map((x) => (
                        <div key={x.date} className="flex h-full flex-1 flex-col justify-end">
                            <div
                                className="flex w-full flex-col justify-end"
                                style={{ height: `${((x.ticket + x.goods) / max) * 88}%` }}
                                title={`${x.date} ¥${(x.ticket + x.goods).toLocaleString()}`}
                            >
                                <div
                                    className="bg-[color:var(--mtrl-sys-color-primary)]"
                                    style={{
                                        height: `${(x.ticket / (x.ticket + x.goods)) * 100}%`,
                                    }}
                                />
                                <div
                                    className="bg-[color:var(--mtrl-sys-color-warning)]"
                                    style={{
                                        height: `${(x.goods / (x.ticket + x.goods)) * 100}%`,
                                    }}
                                />
                            </div>
                            <span className="mt-2 text-center text-xs font-bold text-admin-muted-foreground">
                                {x.date}
                            </span>
                        </div>
                    ))}
                </div>
                <div
                    className="mt-2 h-px bg-[color:var(--mtrl-sys-color-outline-variant)]"
                    aria-hidden
                />
                <div className="mt-4 flex gap-4 text-xs font-black">
                    <span>
                        <i className="mr-2 inline-block size-3 bg-[color:var(--mtrl-sys-color-primary)]" />
                        チケット
                    </span>
                    <span>
                        <i className="mr-2 inline-block size-3 bg-[color:var(--mtrl-sys-color-warning)]" />
                        物販
                    </span>
                </div>
            </AppCard>
            <div className="grid gap-5 lg:grid-cols-2">
                <Table label="作品別チケット売上">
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
                </Table>
                <Table label="物販カテゴリ別売上">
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
                </Table>
            </div>
        </div>
    )
}

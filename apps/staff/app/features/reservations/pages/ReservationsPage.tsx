import { useMemo, useState } from 'react'
import { Badge, Kpi, PageHeader, TableShell, td, th } from '~/components/ui/ManagementUi'
import type { Reservation } from '~/features/reservations/domain/reservation'

type ReservationsPageProps = { reservations: readonly Reservation[] }

export function ReservationsPage({ reservations }: ReservationsPageProps) {
    const [query, setQuery] = useState('')
    const [status, setStatus] = useState('すべて')
    const rows = useMemo(
        () =>
            reservations.filter(
                (x) =>
                    (status === 'すべて' || x.status === status) &&
                    (!query || Object.values(x).join(' ').includes(query)),
            ),
        [reservations, query, status],
    )
    return (
        <div className="space-y-5">
            <PageHeader
                title="予約管理"
                description="予約状況の検索・確認を行います"
                action={<button className="secondary-button">CSV出力</button>}
            />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Kpi label="本日の予約" value="24件" />
                <Kpi label="確定" value="18件" />
                <Kpi label="キャンセル" value="2件" />
                <Kpi label="実施回" value="4回" />
            </div>
            <section className="space-y-3 rounded-xl border border-admin-border bg-admin-surface p-4">
                <div className="grid gap-3 md:grid-cols-3">
                    <input type="date" className="input" defaultValue="2026-12-01" />
                    <select className="input">
                        <option>すべての作品</option>
                        <option>星降る夜の約束</option>
                        <option>名古屋奇譚</option>
                    </select>
                    <input
                        className="input"
                        placeholder="予約番号・電話番号"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    {['すべて', '確定', 'キャンセル', '実施済'].map((x) => (
                        <button
                            key={x}
                            onClick={() => setStatus(x)}
                            className={status === x ? 'primary-button' : 'secondary-button'}
                        >
                            {x}
                        </button>
                    ))}
                </div>
            </section>
            <TableShell>
                <thead>
                    <tr>
                        {[
                            '予約番号',
                            '予約者',
                            '作品',
                            '日時',
                            'スクリーン',
                            '座席',
                            '枚数',
                            '金額',
                            '支払',
                            'ステータス',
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
                        <tr key={x.id}>
                            <td className={td}>{x.id}</td>
                            <td className={td}>{x.name}</td>
                            <td className={td}>{x.work}</td>
                            <td className={td}>{x.date}</td>
                            <td className={td}>{x.screen}</td>
                            <td className={td}>{x.seats}</td>
                            <td className={td}>{x.count}</td>
                            <td className={td}>{x.amount}</td>
                            <td className={td}>{x.payment}</td>
                            <td className={td}>
                                <Badge
                                    tone={
                                        x.status === '確定'
                                            ? 'success'
                                            : x.status === 'キャンセル'
                                              ? 'danger'
                                              : 'default'
                                    }
                                >
                                    {x.status}
                                </Badge>
                            </td>
                            <td className={td}>
                                <button className="secondary-button">詳細</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </TableShell>
        </div>
    )
}

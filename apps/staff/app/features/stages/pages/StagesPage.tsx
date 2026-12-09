import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Badge, PageHeader, TableShell, td, th } from '~/components/ui/ManagementUi'
import type { Stage } from '~/features/stages/model/stage'
const kana = ['すべて', 'あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ']
type StagesPageProps = { items: readonly Stage[] }

export function StagesPage({ items }: StagesPageProps) {
    const [query, setQuery] = useState('')
    const [type, setType] = useState('すべて')
    const [initial, setInitial] = useState('すべて')
    const rows = useMemo(
        () =>
            items.filter(
                (x) =>
                    (!query || `${x.title}${x.reading}`.includes(query)) &&
                    (type === 'すべて' || x.type === type) &&
                    (initial === 'すべて' || x.reading.startsWith(initial)),
            ),
        [items, query, type, initial],
    )
    return (
        <div className="space-y-5">
            <PageHeader
                title="ステージ"
                description="上映・公演する作品情報を管理します"
                action={
                    <div className="flex flex-wrap gap-2">
                        <Link to="/pricing" className="secondary-button">
                            料金
                        </Link>
                        <button className="primary-button">作品を追加</button>
                    </div>
                }
            />
            <section className="grid gap-3 rounded-xl border border-admin-border bg-admin-surface p-4 md:grid-cols-[1fr_auto]">
                <input
                    className="input"
                    placeholder="タイトル・よみがなで検索"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <div className="flex gap-2">
                    {['すべて', '映画', '演劇'].map((x) => (
                        <button
                            key={x}
                            className={type === x ? 'primary-button' : 'secondary-button'}
                            onClick={() => setType(x)}
                        >
                            {x}
                        </button>
                    ))}
                </div>
                <div className="flex flex-wrap gap-2 md:col-span-2">
                    {kana.map((x) => (
                        <button
                            key={x}
                            className={`rounded-lg px-3 py-2 text-sm font-black ${initial === x ? 'bg-admin-accent text-admin-accent-foreground' : 'bg-admin-muted text-admin-muted-foreground'}`}
                            onClick={() => setInitial(x)}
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
                            'タイトル',
                            '種別',
                            '上映・公演時間',
                            '公開期間',
                            'レーティング',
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
                            <td className={td}>
                                {x.title}
                                <span className="block text-xs text-admin-muted-foreground">
                                    {x.reading}
                                </span>
                            </td>
                            <td className={td}>{x.type}</td>
                            <td className={td}>{x.duration}</td>
                            <td className={td}>{x.period}</td>
                            <td className={td}>{x.rating}</td>
                            <td className={td}>
                                <Badge
                                    tone={
                                        x.status === '公開中'
                                            ? 'success'
                                            : x.status === '終了'
                                              ? 'default'
                                              : 'warning'
                                    }
                                >
                                    {x.status}
                                </Badge>
                            </td>
                            <td className={td}>
                                <button className="secondary-button">編集</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </TableShell>
        </div>
    )
}

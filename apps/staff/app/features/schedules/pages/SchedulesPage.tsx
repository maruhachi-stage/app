import { useState } from 'react'
import { Badge, Card, PageHeader } from '~/components/ui/ManagementUi'
import type { ScheduleSlot } from '~/features/schedules/domain/schedule'
const seats = Array.from({ length: 72 }, (_, i) => ({
    label: `${String.fromCharCode(65 + Math.floor(i / 12))}-${String((i % 12) + 1).padStart(2, '0')}`,
    state: i % 11 === 0 ? 'blocked' : i % 4 === 0 ? 'reserved' : 'free',
}))
type SchedulesPageProps = {
    dates: readonly string[]
    slots: readonly ScheduleSlot[]
}

export function SchedulesPage({ dates, slots }: SchedulesPageProps) {
    const [date, setDate] = useState('12/1 火')
    const [selected, setSelected] = useState(slots[0])
    return (
        <div className="space-y-5">
            <PageHeader
                title="スクリーン予定管理"
                description="上映枠と座席状況を確認・管理します"
                action={<button className="primary-button">枠を追加</button>}
            />
            <div className="flex overflow-x-auto rounded-xl border border-admin-border bg-admin-surface">
                {dates.map((x) => (
                    <button
                        key={x}
                        onClick={() => setDate(x)}
                        className={`min-w-28 px-4 py-3 font-black ${date === x ? 'bg-admin-accent text-admin-accent-foreground' : 'text-admin-muted-foreground'}`}
                    >
                        {x}
                    </button>
                ))}
            </div>
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="space-y-5">
                    <Card>
                        <div className="mb-4 grid grid-cols-[100px_1fr] text-xs font-black text-admin-muted-foreground">
                            <span />
                            <div className="flex justify-between">
                                <span>9:00</span>
                                <span>12:00</span>
                                <span>15:00</span>
                                <span>18:00</span>
                                <span>21:00</span>
                            </div>
                        </div>
                        {['SCREEN 1', 'SCREEN 2', 'SCREEN 3'].map((screen) => (
                            <div
                                key={screen}
                                className="grid grid-cols-[100px_1fr] border-t border-admin-border py-3"
                            >
                                <strong className="text-sm">{screen}</strong>
                                <div className="relative h-16 rounded bg-admin-muted">
                                    {slots
                                        .filter((x) => x.screen === screen)
                                        .map((x) => (
                                            <button
                                                key={x.id}
                                                onClick={() => setSelected(x)}
                                                style={{ left: `${x.left}%`, width: `${x.width}%` }}
                                                className={`absolute top-2 h-12 overflow-hidden rounded-lg px-2 text-left text-xs font-black ${selected.id === x.id ? 'bg-admin-accent text-admin-accent-foreground ring-2 ring-admin-foreground' : 'bg-sky-200 text-sky-900'}`}
                                            >
                                                <span className="block truncate">{x.title}</span>
                                                <span>
                                                    {x.time}・{x.rate}%
                                                </span>
                                            </button>
                                        ))}
                                </div>
                            </div>
                        ))}
                    </Card>
                    <Card>
                        <div className="flex items-center justify-between">
                            <h2 className="font-black">選択日の座席マップ</h2>
                            <div className="flex gap-3 text-xs font-bold">
                                <span>□ 空席</span>
                                <span className="text-admin-accent">■ 予約済</span>
                                <span className="text-admin-muted-foreground">■ 販売停止</span>
                            </div>
                        </div>
                        <div className="mx-auto mt-5 max-w-2xl">
                            <div className="mb-5 rounded bg-admin-muted py-2 text-center text-xs font-black tracking-[.4em]">
                                SCREEN
                            </div>
                            <div className="grid grid-cols-12 gap-1.5">
                                {seats.map((s) => (
                                    <span
                                        title={s.label}
                                        key={s.label}
                                        className={`aspect-square rounded border ${s.state === 'reserved' ? 'border-admin-accent bg-admin-accent' : s.state === 'blocked' ? 'border-admin-muted-foreground bg-admin-muted-foreground' : 'border-admin-border bg-admin-surface'}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </Card>
                </div>
                <Card className="h-fit xl:sticky xl:top-4">
                    <p className="text-xs font-black text-admin-muted-foreground">選択中の上映枠</p>
                    <h2 className="mt-2 text-xl font-black">{selected.title}</h2>
                    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <dt className="text-admin-muted-foreground">日時</dt>
                        <dd className="font-black">2026/12/01 {selected.time}</dd>
                        <dt className="text-admin-muted-foreground">スクリーン</dt>
                        <dd className="font-black">{selected.screen}</dd>
                        <dt className="text-admin-muted-foreground">満席率</dt>
                        <dd>
                            <Badge tone={selected.rate > 80 ? 'danger' : 'success'}>
                                {selected.rate}%
                            </Badge>
                        </dd>
                        <dt className="text-admin-muted-foreground">予約</dt>
                        <dd className="font-black">86件</dd>
                    </dl>
                    <div className="mt-5 grid gap-2">
                        <button className="primary-button">枠を編集</button>
                        <button className="secondary-button">予約一覧</button>
                        <button className="secondary-button text-admin-danger">
                            選択枠をブロック
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    )
}

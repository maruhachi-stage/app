import addIcon from '@material-symbols/svg-400/outlined/add.svg?raw'
import { Button, Tab, Tabs } from 'material/react'
import { useState } from 'react'
import type { ScheduleSlot } from '~/features/schedules/model/schedule'
import { AppCard } from '~/features/shared/components/AppCard'
import { PageHeader } from '~/features/shared/components/PageHeader'
import { StatusBadge } from '~/features/shared/components/StatusBadge'
import { iconMarkup } from '~/features/shared/model/icon-markup'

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
                title="スケジュール"
                description="上映枠と座席状況を確認・管理します"
                actions={
                    <Button variant="filled" icon={iconMarkup(addIcon)}>
                        枠を追加
                    </Button>
                }
            />
            <Tabs
                value={date}
                aria-label="日付"
                onChange={(event) => {
                    if (event.detail.value) setDate(event.detail.value)
                }}
            >
                {dates.map((x) => (
                    <Tab key={x} value={x} label={x} />
                ))}
            </Tabs>
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="space-y-5">
                    <AppCard>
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
                                className="grid grid-cols-[100px_1fr] items-center py-3"
                            >
                                <strong className="text-sm">{screen}</strong>
                                <div className="relative h-16 rounded-m3-sm bg-[color:var(--mtrl-sys-color-surface-container-high)]">
                                    {slots
                                        .filter((x) => x.screen === screen)
                                        .map((x) => (
                                            <button
                                                key={x.id}
                                                onClick={() => setSelected(x)}
                                                style={{ left: `${x.left}%`, width: `${x.width}%` }}
                                                className={`absolute top-2 h-12 overflow-hidden rounded-m3-sm px-2 text-left text-xs font-black ${selected.id === x.id ? 'bg-[color:var(--mtrl-sys-color-primary)] text-[color:var(--mtrl-sys-color-on-primary)] outline outline-2 outline-offset-1 outline-[color:var(--mtrl-sys-color-on-surface)]' : 'bg-[color:var(--mtrl-sys-color-primary-container)] text-[color:var(--mtrl-sys-color-on-primary-container)]'}`}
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
                    </AppCard>
                    <AppCard>
                        <div className="flex items-center justify-between">
                            <h2 className="font-black">選択日の座席マップ</h2>
                            <div className="flex gap-3 text-xs font-bold">
                                <span>□ 空席</span>
                                <span className="text-[color:var(--mtrl-sys-color-primary)]">
                                    ■ 予約済
                                </span>
                                <span className="text-admin-muted-foreground">■ 販売停止</span>
                            </div>
                        </div>
                        <div className="mx-auto mt-5 max-w-2xl">
                            <div className="mb-5 rounded-m3-sm bg-[color:var(--mtrl-sys-color-surface-container-high)] py-2 text-center text-xs font-black tracking-[.4em]">
                                SCREEN
                            </div>
                            <div className="grid grid-cols-12 gap-1.5">
                                {seats.map((s) => (
                                    <span
                                        title={s.label}
                                        key={s.label}
                                        className={`aspect-square rounded-m3-xs ${s.state === 'reserved' ? 'bg-[color:var(--mtrl-sys-color-primary)]' : s.state === 'blocked' ? 'bg-[color:var(--mtrl-sys-color-outline-variant)]' : 'bg-[color:var(--mtrl-sys-color-surface-container-highest)]'}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </AppCard>
                </div>
                <AppCard className="h-fit p-5 xl:sticky xl:top-4">
                    <p className="text-xs font-black text-admin-muted-foreground">選択中の上映枠</p>
                    <h2 className="mt-2 text-xl font-black">{selected.title}</h2>
                    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <dt className="text-admin-muted-foreground">日時</dt>
                        <dd className="font-black">2026/12/01 {selected.time}</dd>
                        <dt className="text-admin-muted-foreground">スクリーン</dt>
                        <dd className="font-black">{selected.screen}</dd>
                        <dt className="text-admin-muted-foreground">満席率</dt>
                        <dd>
                            <StatusBadge tone={selected.rate > 80 ? 'danger' : 'success'}>
                                {selected.rate}%
                            </StatusBadge>
                        </dd>
                        <dt className="text-admin-muted-foreground">予約</dt>
                        <dd className="font-black">86件</dd>
                    </dl>
                    <div className="mt-5 grid gap-2">
                        <Button variant="filled" className="w-full justify-center">
                            枠を編集
                        </Button>
                        <Button variant="tonal" className="w-full justify-center">
                            予約一覧
                        </Button>
                        <Button
                            variant="text"
                            className="w-full justify-center [--mtrl-button-text-color:var(--mtrl-sys-color-error)]"
                        >
                            選択枠をブロック
                        </Button>
                    </div>
                </AppCard>
            </div>
        </div>
    )
}

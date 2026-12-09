import { Chip, Chips, Search, Select, SelectOption } from 'material/react'
import type { StageSort, StageStatus, StageType } from '~/features/stages/model/stage'

const typeFilters: readonly { value: 'all' | StageType; label: string }[] = [
    { value: 'all', label: 'すべて' },
    { value: 'movie', label: '映画' },
    { value: 'stage', label: '演劇' },
    { value: 'event', label: 'イベント' },
]

const statusFilters: readonly { value: 'all' | StageStatus; label: string }[] = [
    { value: 'all', label: 'すべて' },
    { value: 'now_showing', label: '公開中' },
    { value: 'coming_soon', label: '公開予定' },
    { value: 'ended', label: '終了' },
]

const sortOptions: readonly { value: StageSort; label: string }[] = [
    { value: 'status', label: '状態順' },
    { value: 'start', label: '開始日順' },
    { value: 'title', label: 'タイトル順' },
]

type StageFiltersProps = {
    query: string
    onQueryChange: (value: string) => void
    type: 'all' | StageType
    onTypeChange: (value: 'all' | StageType) => void
    status: 'all' | StageStatus
    onStatusChange: (value: 'all' | StageStatus) => void
    sortKey: StageSort
    onSortChange: (value: StageSort) => void
}

/** 検索・種別/状態チップ・並び替え。すべて Material コンポーネント。 */
export function StageFilters({
    query,
    onQueryChange,
    type,
    onTypeChange,
    status,
    onStatusChange,
    sortKey,
    onSortChange,
}: StageFiltersProps) {
    return (
        <section className="space-y-3 rounded-xl border border-admin-border bg-admin-surface p-4">
            <Search
                value={query}
                placeholder="タイトル・よみがなで検索"
                fullWidth
                onInput={(event) => onQueryChange(event.detail.value)}
            />
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Chips
                    selection="single"
                    value={type}
                    aria-label="種別で絞り込む"
                    onChange={(event) => {
                        const raw = event.detail.value
                        const next = Array.isArray(raw) ? raw[0] : raw
                        if (next) onTypeChange(next as 'all' | StageType)
                    }}
                >
                    {typeFilters.map((x) => (
                        <Chip key={x.value} value={x.value} label={x.label} />
                    ))}
                </Chips>
                <Chips
                    selection="single"
                    value={status}
                    aria-label="状態で絞り込む"
                    onChange={(event) => {
                        const raw = event.detail.value
                        const next = Array.isArray(raw) ? raw[0] : raw
                        if (next) onStatusChange(next as 'all' | StageStatus)
                    }}
                >
                    {statusFilters.map((x) => (
                        <Chip key={x.value} value={x.value} label={x.label} />
                    ))}
                </Chips>
                <div className="ml-auto">
                    <Select
                        className="w-36"
                        label="並び替え"
                        value={sortKey}
                        onChange={(event) => {
                            const next = event.detail.value
                            if (next) onSortChange(next as StageSort)
                        }}
                    >
                        {sortOptions.map((x) => (
                            <SelectOption key={x.value} value={x.value} label={x.label} />
                        ))}
                    </Select>
                </div>
            </div>
        </section>
    )
}

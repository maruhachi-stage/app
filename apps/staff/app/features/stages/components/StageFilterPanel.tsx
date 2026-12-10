import { Button, Chip, Chips, MenuItem, SplitButton } from 'material/react'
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

type StageFilterPanelProps = {
    open: boolean
    type: 'all' | StageType
    onTypeChange: (value: 'all' | StageType) => void
    status: 'all' | StageStatus
    onStatusChange: (value: 'all' | StageStatus) => void
    sortKey: StageSort
    onSortChange: (value: StageSort) => void
    onClear: () => void
    clearDisabled: boolean
}

/** 種別・状態・並び替えをまとめたフィルターのフローティングメニュー。 */
export function StageFilterPanel({
    open,
    type,
    onTypeChange,
    status,
    onStatusChange,
    sortKey,
    onSortChange,
    onClear,
    clearDisabled,
}: StageFilterPanelProps) {
    if (!open) return null

    return (
        <div
            id="stage-filter-panel"
            role="dialog"
            aria-label="フィルター"
            className="m3e-pop absolute top-full right-0 z-20 mt-2 w-[22rem] space-y-4 rounded-2xl border border-admin-border bg-admin-muted p-4 shadow-2xl"
        >
            <div className="space-y-2">
                <p className="text-xs font-bold text-admin-muted-foreground">種別</p>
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
            </div>
            <div className="space-y-2">
                <p className="text-xs font-bold text-admin-muted-foreground">状態</p>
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
            </div>
            <div className="space-y-2">
                <p className="text-xs font-bold text-admin-muted-foreground">並び替え</p>
                <SplitButton
                    label={sortOptions.find((x) => x.value === sortKey)?.label ?? ''}
                    trailingLabel="並び替え"
                    variant="tonal"
                    size="s"
                    onSelect={(event) => {
                        const next = event.detail.value
                        if (next) onSortChange(next as StageSort)
                    }}
                >
                    {sortOptions.map((x) => (
                        <MenuItem key={x.value} value={x.value} label={x.label} />
                    ))}
                </SplitButton>
            </div>
            <div className="flex justify-end border-t border-admin-border pt-3">
                <Button variant="text" size="s" onClick={onClear} disabled={clearDisabled}>
                    クリア
                </Button>
            </div>
        </div>
    )
}

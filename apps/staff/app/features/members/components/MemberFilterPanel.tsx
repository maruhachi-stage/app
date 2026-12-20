import { Button, Chip, Chips, MenuItem, SplitButton } from 'material/react'
import {
    MEMBER_SORT_LABELS,
    MEMBER_STATUS_LABELS,
    type MemberSort,
    type MemberStatusFilter,
} from '~/features/members/model/member'

const statusFilters: readonly { value: MemberStatusFilter; label: string }[] = [
    { value: 'all', label: 'すべて' },
    { value: 'active', label: MEMBER_STATUS_LABELS.active },
    { value: 'withdrawn', label: MEMBER_STATUS_LABELS.withdrawn },
]

const sortOptions = (Object.keys(MEMBER_SORT_LABELS) as MemberSort[]).map((value) => ({
    value,
    label: MEMBER_SORT_LABELS[value],
}))

type MemberFilterPanelProps = {
    open: boolean
    status: MemberStatusFilter
    onStatusChange: (value: MemberStatusFilter) => void
    sort: MemberSort
    onSortChange: (value: MemberSort) => void
    onClear: () => void
    clearDisabled: boolean
}

/** 状態と並び替えをまとめたフィルターのフローティングメニュー。 */
export function MemberFilterPanel({
    open,
    status,
    onStatusChange,
    sort,
    onSortChange,
    onClear,
    clearDisabled,
}: MemberFilterPanelProps) {
    if (!open) return null

    return (
        <div
            id="member-filter-panel"
            role="dialog"
            aria-label="フィルター"
            className="m3e-pop absolute top-full right-0 z-20 mt-2 w-[22rem] space-y-4 rounded-m3-lg bg-[color:var(--mtrl-sys-color-surface-container-high)] p-4 shadow-2xl"
        >
            <div className="space-y-2">
                <p className="text-xs font-bold text-admin-muted-foreground">状態</p>
                <Chips
                    selection="single"
                    value={status}
                    aria-label="状態で絞り込む"
                    onChange={(event) => {
                        const raw = event.detail.value
                        const next = Array.isArray(raw) ? raw[0] : raw
                        if (next) onStatusChange(next as MemberStatusFilter)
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
                    label={MEMBER_SORT_LABELS[sort]}
                    trailingLabel="並び替え"
                    variant="tonal"
                    size="s"
                    onSelect={(event) => {
                        const next = event.detail.value
                        if (next) onSortChange(next as MemberSort)
                    }}
                >
                    {sortOptions.map((x) => (
                        <MenuItem key={x.value} value={x.value} label={x.label} />
                    ))}
                </SplitButton>
            </div>
            <div className="flex justify-end pt-1">
                <Button variant="text" size="s" onClick={onClear} disabled={clearDisabled}>
                    クリア
                </Button>
            </div>
        </div>
    )
}

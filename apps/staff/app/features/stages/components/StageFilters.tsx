import { StageFilterPanel } from '~/features/stages/components/StageFilterPanel'
import { StageToolbar } from '~/features/stages/components/StageToolbar'
import type { StageSort, StageStatus, StageType } from '~/features/stages/model/stage'
import type { StageView } from '~/features/stages/model/stage-view'
import { SearchField } from '~/features/shared/components/FormFields'
import { useFilterPanel } from '~/features/shared/hooks/useFilterPanel'

type StageFiltersProps = {
    query: string
    onQueryChange: (value: string) => void
    type: 'all' | StageType
    onTypeChange: (value: 'all' | StageType) => void
    status: 'all' | StageStatus
    onStatusChange: (value: 'all' | StageStatus) => void
    sortKey: StageSort
    onSortChange: (value: StageSort) => void
    view: StageView
    onViewChange: (value: StageView) => void
}

/**
 * 検索とツールバー。フィルターと表示切替は1つの Button group にまとめ、
 * フィルターの中身はフローティングメニューに置く。
 */
export function StageFilters({
    query,
    onQueryChange,
    type,
    onTypeChange,
    status,
    onStatusChange,
    sortKey,
    onSortChange,
    view,
    onViewChange,
}: StageFiltersProps) {
    const { open, setOpen, rootRef } = useFilterPanel()
    const activeCount = (type === 'all' ? 0 : 1) + (status === 'all' ? 0 : 1)

    return (
        <section className="flex items-center gap-2">
            <SearchField
                value={query}
                onChange={onQueryChange}
                placeholder="タイトルで検索"
                ariaLabel="タイトルで検索"
            />
            <div ref={rootRef} className="relative flex-none">
                <StageToolbar
                    activeCount={activeCount}
                    view={view}
                    onViewChange={(next) => {
                        onViewChange(next)
                        setOpen(false)
                    }}
                    onFilterToggle={() => setOpen((value) => !value)}
                />
                <StageFilterPanel
                    open={open}
                    type={type}
                    onTypeChange={onTypeChange}
                    status={status}
                    onStatusChange={onStatusChange}
                    sortKey={sortKey}
                    onSortChange={onSortChange}
                    onClear={() => {
                        onTypeChange('all')
                        onStatusChange('all')
                    }}
                    clearDisabled={activeCount === 0}
                />
            </div>
        </section>
    )
}

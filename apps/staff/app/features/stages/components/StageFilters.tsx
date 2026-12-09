import filterList from '@material-symbols/svg-400/outlined/filter_list.svg?raw'
import filterListOff from '@material-symbols/svg-400/outlined/filter_list_off.svg?raw'
import { ButtonGroup, ButtonGroupItem, Search } from 'material/react'
import { iconMarkup } from '~/features/shared/model/icon-markup'
import { StageFilterPanel } from '~/features/stages/components/StageFilterPanel'
import { useFilterPanel } from '~/features/stages/hooks/useFilterPanel'
import type { StageSort, StageStatus, StageType } from '~/features/stages/model/stage'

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

/**
 * 検索とフィルター。種別・状態・並び替えは1つのフローティングメニューに
 * まとめ、検索の右に connected な Button group を置く。カードには載せず、
 * 検索バーとボタンだけを背景の上に浮かせる。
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
}: StageFiltersProps) {
    const { open, setOpen, rootRef } = useFilterPanel()
    const activeCount = (type === 'all' ? 0 : 1) + (status === 'all' ? 0 : 1)

    return (
        <section className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
                <Search
                    value={query}
                    placeholder="タイトル・よみがなで検索"
                    fullWidth
                    onInput={(event) => onQueryChange(event.detail.value)}
                />
            </div>
            <div ref={rootRef} className="relative flex-none">
                <ButtonGroup
                    kind="connected"
                    selection="none"
                    variant="tonal"
                    size="m"
                    shape="round"
                    aria-label="フィルター"
                    onAction={(event) => {
                        if (event.detail.index === 0) setOpen((value) => !value)
                        else {
                            onTypeChange('all')
                            onStatusChange('all')
                        }
                    }}
                >
                    <ButtonGroupItem
                        value="filter"
                        icon={iconMarkup(filterList)}
                        label={activeCount ? `フィルター ${activeCount}` : 'フィルター'}
                        aria-label="フィルターを開く"
                    />
                    <ButtonGroupItem
                        value="clear"
                        icon={iconMarkup(filterListOff)}
                        aria-label="フィルターを解除"
                        disabled={activeCount === 0}
                    />
                </ButtonGroup>
                <StageFilterPanel
                    open={open}
                    type={type}
                    onTypeChange={onTypeChange}
                    status={status}
                    onStatusChange={onStatusChange}
                    sortKey={sortKey}
                    onSortChange={onSortChange}
                />
            </div>
        </section>
    )
}

import filterList from '@material-symbols/svg-400/outlined/filter_list.svg?raw'
import { Badge, ButtonGroup, ButtonGroupItem } from 'material/react'
import { MemberFilterPanel } from '~/features/members/components/MemberFilterPanel'
import type { MemberSort, MemberStatusFilter } from '~/features/members/model/member'
import { SearchField } from '~/features/shared/components/FormFields'
import { useFilterPanel } from '~/features/shared/hooks/useFilterPanel'
import { iconMarkup } from '~/features/shared/model/icon-markup'

type MemberFiltersProps = {
    query: string
    onQueryChange: (value: string) => void
    status: MemberStatusFilter
    onStatusChange: (value: MemberStatusFilter) => void
    sort: MemberSort
    onSortChange: (value: MemberSort) => void
    activeCount: number
    onClear: () => void
}

/**
 * 検索とフィルター。絞り込みと並び替えはフィルターボタンの
 * フローティングメニューにまとめ、適用中の数だけボタンに出す。
 */
export function MemberFilters({
    query,
    onQueryChange,
    status,
    onStatusChange,
    sort,
    onSortChange,
    activeCount,
    onClear,
}: MemberFiltersProps) {
    const { open, setOpen, rootRef } = useFilterPanel()

    return (
        <section className="mb-5 flex items-center gap-2">
            <div className="min-w-0 flex-1">
                <SearchField
                    value={query}
                    onChange={onQueryChange}
                    placeholder="ユーザー名で検索"
                    ariaLabel="ユーザー名で検索"
                />
            </div>
            <div ref={rootRef} className="relative flex-none">
                <div className="relative">
                    <ButtonGroup
                        kind="connected"
                        selection="none"
                        variant="tonal"
                        size="m"
                        shape="round"
                        aria-label="フィルター"
                        onAction={() => setOpen((value) => !value)}
                    >
                        <ButtonGroupItem
                            value="filter"
                            icon={iconMarkup(filterList)}
                            aria-label="フィルター"
                        />
                    </ButtonGroup>
                    {activeCount > 0 && (
                        <Badge
                            className="pointer-events-none absolute top-1 right-1"
                            label={String(activeCount)}
                            color="primary"
                        />
                    )}
                </div>
                <MemberFilterPanel
                    open={open}
                    status={status}
                    onStatusChange={onStatusChange}
                    sort={sort}
                    onSortChange={onSortChange}
                    onClear={onClear}
                    clearDisabled={activeCount === 0}
                />
            </div>
        </section>
    )
}

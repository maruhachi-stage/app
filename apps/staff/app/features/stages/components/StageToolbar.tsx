import filterList from '@material-symbols/svg-400/outlined/filter_list.svg?raw'
import gridView from '@material-symbols/svg-400/outlined/grid_view.svg?raw'
import viewList from '@material-symbols/svg-400/outlined/view_list.svg?raw'
import { Badge, ButtonGroup, ButtonGroupItem } from 'material/react'
import { iconMarkup } from '~/features/shared/model/icon-markup'
import type { StageView } from '~/features/stages/model/stage-view'

type StageToolbarProps = {
    activeCount: number
    view: StageView
    onViewChange: (value: StageView) => void
    onFilterToggle: () => void
}

/**
 * フィルター（1ボタン）と、リスト/グリッドの表示切替（2ボタン）を
 * それぞれ connected な Button group にする。
 */
export function StageToolbar({
    activeCount,
    view,
    onViewChange,
    onFilterToggle,
}: StageToolbarProps) {
    return (
        <div className="flex items-center gap-2">
            <div className="relative">
                <ButtonGroup
                    kind="connected"
                    selection="none"
                    variant="tonal"
                    size="m"
                    shape="round"
                    aria-label="フィルター"
                    onAction={onFilterToggle}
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
            <ButtonGroup
                kind="connected"
                selection="single"
                variant="tonal"
                size="m"
                shape="round"
                value={view}
                aria-label="表示切替"
                onChange={(event) => {
                    const next = event.detail.value
                    if (next === 'list' || next === 'grid') onViewChange(next)
                }}
            >
                <ButtonGroupItem value="list" icon={iconMarkup(viewList)} aria-label="リスト表示" />
                <ButtonGroupItem
                    value="grid"
                    icon={iconMarkup(gridView)}
                    aria-label="グリッド表示"
                />
            </ButtonGroup>
        </div>
    )
}

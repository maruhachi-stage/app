import { ButtonGroup, ButtonGroupItem, Chip, Chips } from 'material/react'

export type FilterOption<T extends string> = {
    value: T
    label: string
}

/** 単一選択のフィルターチップ。 */
export function FilterChips<T extends string>({
    value,
    options,
    onChange,
    ariaLabel,
}: {
    value: T
    options: readonly FilterOption<T>[]
    onChange: (value: T) => void
    ariaLabel?: string
}) {
    return (
        <Chips
            selection="single"
            value={value}
            aria-label={ariaLabel}
            onChange={(event) => {
                const raw = event.detail.value
                const next = Array.isArray(raw) ? raw[0] : raw
                if (next) onChange(next as T)
            }}
        >
            {options.map((option) => (
                <Chip key={option.value} value={option.value} label={option.label} />
            ))}
        </Chips>
    )
}

/** connected な Button group を使った単一選択の切り替え。 */
export function SegmentedFilter<T extends string>({
    value,
    options,
    onChange,
    ariaLabel,
}: {
    value: T
    options: readonly FilterOption<T>[]
    onChange: (value: T) => void
    ariaLabel?: string
}) {
    return (
        <ButtonGroup
            kind="connected"
            selection="single"
            variant="tonal"
            size="s"
            shape="round"
            value={value}
            aria-label={ariaLabel}
            onChange={(event) => {
                const next = event.detail.value
                if (typeof next === 'string') onChange(next as T)
            }}
        >
            {options.map((option) => (
                <ButtonGroupItem key={option.value} value={option.value} label={option.label} />
            ))}
        </ButtonGroup>
    )
}

import { isValidPrice } from '~/features/pricing/domain/pricing'

type PriceInputProps = {
    label: string
    value: number
    onChange: (value: number) => void
    prefix?: string
}

/** 「¥ [1900]」形式の金額入力。不正な値は枠を赤くする。空欄は NaN として扱う。 */
export function PriceInput({ label, value, onChange, prefix = '¥' }: PriceInputProps) {
    const invalid = !isValidPrice(value)
    return (
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden className="text-xs text-admin-muted-foreground">
                {prefix}
            </span>
            <input
                type="number"
                inputMode="numeric"
                min={0}
                step={10}
                aria-label={label}
                aria-invalid={invalid}
                value={Number.isNaN(value) ? '' : value}
                onChange={(event) =>
                    onChange(event.target.value === '' ? Number.NaN : Number(event.target.value))
                }
                className={`input h-10 w-32 text-right tabular-nums ${invalid ? 'border-admin-danger' : ''}`}
            />
        </span>
    )
}

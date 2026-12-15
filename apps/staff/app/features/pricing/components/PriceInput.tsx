import { isValidPrice } from '~/features/pricing/model/pricing'
import { TextField } from '~/features/shared/components/FormFields'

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
        <TextField
            type="number"
            inputMode="numeric"
            ariaLabel={label}
            prefixText={prefix}
            error={invalid}
            value={Number.isNaN(value) ? '' : String(value)}
            onChange={(next) => onChange(next === '' ? Number.NaN : Number(next))}
            className="w-32"
        />
    )
}

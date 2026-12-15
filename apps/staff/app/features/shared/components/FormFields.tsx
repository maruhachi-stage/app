import {
    Checkbox,
    Search,
    Select,
    SelectOption,
    TextField as MaterialTextField,
} from 'material/react'
import type { ReactNode } from 'react'

type TextFieldProps = {
    label?: string
    value: string
    onChange: (value: string) => void
    variant?: 'filled' | 'outlined'
    type?: string
    placeholder?: string
    required?: boolean
    disabled?: boolean
    error?: boolean
    supportingText?: string
    prefixText?: string
    suffixText?: string
    maxLength?: number
    autoComplete?: string
    inputMode?: string
    pattern?: string
    ariaLabel?: string
    className?: string
    trailingIcon?: string
    trailingIconLabel?: string
    onTrailing?: () => void
}

/** M3 の Text field。値は文字列で受け渡し、変化を onInput で拾う。 */
export function TextField({
    label,
    value,
    onChange,
    variant = 'filled',
    type,
    placeholder,
    required,
    disabled,
    error,
    supportingText,
    prefixText,
    suffixText,
    maxLength,
    autoComplete,
    inputMode,
    pattern,
    ariaLabel,
    className,
    trailingIcon,
    trailingIconLabel,
    onTrailing,
}: TextFieldProps) {
    return (
        <MaterialTextField
            className={className}
            variant={variant}
            label={label}
            value={value}
            type={type}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            error={error}
            supportingText={supportingText}
            prefixText={prefixText}
            suffixText={suffixText}
            maxlength={maxLength}
            autocomplete={autoComplete}
            inputmode={inputMode}
            pattern={pattern}
            ariaLabel={ariaLabel}
            trailingIcon={trailingIcon}
            trailingIconLabel={trailingIconLabel}
            onTrailing={onTrailing ? () => onTrailing() : undefined}
            onInput={(event) => onChange(event.detail.value)}
        />
    )
}

/** M3 の Search。入力中の値をそのまま返す。 */
export function SearchField({
    value,
    onChange,
    placeholder,
    ariaLabel,
    className,
}: {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    ariaLabel?: string
    className?: string
}) {
    return (
        <MaterialSearchWrapper>
            <Search
                className={className}
                value={value}
                placeholder={placeholder}
                ariaLabel={ariaLabel}
                fullWidth
                onInput={(event) => onChange(event.detail.value)}
            />
        </MaterialSearchWrapper>
    )
}

/** Search を幅いっぱいに広げるためのラッパー。 */
function MaterialSearchWrapper({ children }: { children: ReactNode }) {
    return <div className="min-w-0 flex-1">{children}</div>
}

export type SelectOptionItem = {
    value: string
    label: string
}

/** M3 の Select。null は無視して現在値を保つ。 */
export function SelectField({
    label,
    value,
    onChange,
    options,
    ariaLabel,
    disabled,
    className,
}: {
    label?: string
    value: string
    onChange: (value: string) => void
    options: readonly SelectOptionItem[]
    ariaLabel?: string
    disabled?: boolean
    className?: string
}) {
    return (
        <Select
            className={className}
            label={label}
            value={value}
            disabled={disabled}
            ariaLabel={ariaLabel}
            onChange={(event) => {
                const next = event.detail.value
                if (next !== null) onChange(next)
            }}
        >
            {options.map((option) => (
                <SelectOption key={option.value} value={option.value} label={option.label} />
            ))}
        </Select>
    )
}

/** M3 の Checkbox。ラベルは子要素として渡す。 */
export function CheckboxField({
    checked,
    onChange,
    children,
    ariaLabel,
    disabled,
    className,
}: {
    checked: boolean
    onChange: (checked: boolean) => void
    children?: ReactNode
    ariaLabel?: string
    disabled?: boolean
    className?: string
}) {
    return (
        <Checkbox
            className={className}
            checked={checked}
            disabled={disabled}
            ariaLabel={ariaLabel}
            onChange={(event) => onChange(event.detail.checked)}
        >
            {children}
        </Checkbox>
    )
}

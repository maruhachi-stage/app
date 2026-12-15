import errorIcon from '@material-symbols/svg-400/outlined/error.svg?raw'
import infoIcon from '@material-symbols/svg-400/outlined/info.svg?raw'
import { LoadingIndicator } from 'material/react'
import { useId, type ReactNode } from 'react'
import { iconMarkup } from '~/features/shared/model/icon-markup'

export const LOGIN_FEEDBACK_ID = 'login-feedback'

type LoginInputProps = {
    label: string
    value: string
    onChange: (value: string) => void
    type?: string
    autoComplete?: string
    required?: boolean
    inputMode?: 'text' | 'numeric' | 'tel' | 'email' | 'url' | 'search' | 'none' | 'decimal'
    pattern?: string
    maxLength?: number
    trailingIcon?: string
    trailingIconLabel?: string
    trailingPressed?: boolean
    onTrailing?: () => void
    autoFocus?: boolean
    invalid?: boolean
    describedBy?: string
    align?: 'start' | 'center'
}

/** Spotify のようなフラットな入力欄。ラベルは入力欄の上に置く。 */
export function LoginInput({
    label,
    value,
    onChange,
    type = 'text',
    autoComplete,
    required,
    inputMode,
    pattern,
    maxLength,
    trailingIcon,
    trailingIconLabel,
    trailingPressed,
    onTrailing,
    autoFocus,
    invalid,
    describedBy,
    align = 'start',
}: LoginInputProps) {
    const id = useId()
    return (
        <div className="grid gap-2">
            <label htmlFor={id} className="text-sm font-semibold text-admin-foreground">
                {label}
            </label>
            <div className="relative">
                <input
                    id={id}
                    type={type}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    autoComplete={autoComplete}
                    required={required}
                    inputMode={inputMode}
                    pattern={pattern}
                    maxLength={maxLength}
                    autoFocus={autoFocus}
                    aria-invalid={invalid || undefined}
                    aria-describedby={describedBy}
                    className={`login-input h-14 w-full rounded-m3-sm border bg-[color:var(--mtrl-sys-color-surface-container-high)] px-4 text-base text-admin-foreground outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-admin-muted-foreground ${
                        invalid
                            ? 'border-[color:var(--mtrl-sys-color-error)] focus:shadow-[0_0_0_1px_var(--mtrl-sys-color-error)]'
                            : 'border-[color:var(--mtrl-sys-color-outline)] hover:border-[color:var(--mtrl-sys-color-on-surface-variant)] focus:border-[color:var(--mtrl-sys-color-primary)] focus:shadow-[0_0_0_1px_var(--mtrl-sys-color-primary)]'
                    } ${trailingIcon ? 'pr-12' : ''} ${
                        align === 'center'
                            ? 'text-center text-2xl font-semibold tracking-[0.5em] tabular-nums'
                            : ''
                    }`}
                />
                {trailingIcon && (
                    <button
                        type="button"
                        aria-label={trailingIconLabel}
                        aria-pressed={trailingPressed}
                        onClick={onTrailing}
                        className="absolute inset-y-0 right-0 grid w-12 place-items-center text-admin-muted-foreground transition-colors hover:text-admin-foreground focus-visible:text-admin-foreground focus-visible:outline-none"
                    >
                        <span
                            aria-hidden
                            className="inline-flex size-5 [&_svg]:size-5 [&_svg]:fill-current"
                            dangerouslySetInnerHTML={{ __html: trailingIcon }}
                        />
                    </button>
                )}
            </div>
        </div>
    )
}

type LoginButtonProps = {
    children: ReactNode
    type?: 'button' | 'submit'
    disabled?: boolean
    loading?: boolean
    onClick?: () => void
}

/** 横いっぱいのログインボタン。押下時は M3E の button と同じ形状モーフにする。 */
export function LoginButton({
    children,
    type = 'button',
    disabled,
    loading = false,
    onClick,
}: LoginButtonProps) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            onClick={onClick}
            className="login-morph-button"
        >
            {loading ? <LoadingIndicator size={24} aria-label="確認中" /> : children}
        </button>
    )
}

/**
 * 入力欄の下に置く専用のエラー・案内枠。
 * 空のときは高さ 0 で畳み、内容が入るときだけ滑らかに開く（空の余白を作らない）。
 */
export function LoginFeedback({
    id,
    error,
    message,
}: {
    id: string
    error?: string
    message?: string
}) {
    const content = error || message
    const isError = Boolean(error)
    return (
        <div
            id={id}
            role={isError ? 'alert' : 'status'}
            aria-live="polite"
            className={`login-feedback ${content ? 'is-open' : ''}`}
        >
            <div className="min-h-0 overflow-hidden">
                {content && (
                    <p
                        className={`flex items-start gap-2 rounded-m3-sm px-4 py-3 text-sm leading-relaxed ${
                            isError
                                ? 'bg-[color-mix(in_srgb,var(--mtrl-sys-color-error)_14%,var(--mtrl-sys-color-surface-container))] text-[color:var(--mtrl-sys-color-error)]'
                                : 'bg-[color-mix(in_srgb,var(--mtrl-sys-color-primary)_12%,var(--mtrl-sys-color-surface-container))] text-[color:var(--mtrl-sys-color-on-surface)]'
                        }`}
                    >
                        <span
                            aria-hidden
                            className="mt-0.5 inline-flex size-[18px] shrink-0 [&_svg]:size-[18px] [&_svg]:fill-current"
                            dangerouslySetInnerHTML={{
                                __html: iconMarkup(isError ? errorIcon : infoIcon),
                            }}
                        />
                        <span>{content}</span>
                    </p>
                )}
            </div>
        </div>
    )
}

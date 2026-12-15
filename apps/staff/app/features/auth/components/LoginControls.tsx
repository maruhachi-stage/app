import { useId, type ReactNode } from 'react'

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
}: LoginInputProps) {
    const id = useId()
    return (
        <div className="grid gap-2">
            <label htmlFor={id} className="text-sm font-bold text-admin-foreground">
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
                    className={`h-14 w-full rounded-m3-sm border border-[color:var(--mtrl-sys-color-outline)] bg-[color:var(--mtrl-sys-color-surface-container-low)] px-4 text-base font-medium text-admin-foreground outline-none transition-colors placeholder:text-admin-muted-foreground focus:border-[color:var(--mtrl-sys-color-primary)] focus:shadow-[inset_0_0_0_1px_var(--mtrl-sys-color-primary)] ${
                        trailingIcon ? 'pr-12' : ''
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
    onClick?: () => void
}

/** 横いっぱいのログインボタン。押下時は M3E の button と同じ形状モーフにする。 */
export function LoginButton({ children, type = 'button', disabled, onClick }: LoginButtonProps) {
    return (
        <button type={type} disabled={disabled} onClick={onClick} className="login-morph-button">
            {children}
        </button>
    )
}

/** 入力欄の下に置く専用のエラー・案内枠。空でも高さを確保してレイアウトをずらさない。 */
export function LoginFeedback({ error, message }: { error?: string; message?: string }) {
    const content = error || message
    const tone = error ? 'error' : 'info'
    return (
        <div
            role={error ? 'alert' : 'status'}
            aria-live="polite"
            className={`flex min-h-11 items-center rounded-m3-sm px-4 py-3 text-sm font-bold ${
                content
                    ? tone === 'error'
                        ? 'bg-[color:var(--mtrl-sys-color-error-container)] text-[color:var(--mtrl-sys-color-on-error-container)]'
                        : 'bg-[color:var(--mtrl-sys-color-surface-container)] text-admin-muted-foreground'
                    : ''
            }`}
        >
            {content}
        </div>
    )
}

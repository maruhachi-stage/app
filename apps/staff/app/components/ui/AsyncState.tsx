import { Button, LoadingIndicator } from 'material/react'

export function LoadingMessage() {
    return (
        <div className="flex items-center justify-center gap-3 rounded-m3-lg bg-[color:var(--mtrl-sys-color-surface-container)] p-10 text-center text-sm font-bold text-admin-muted-foreground">
            <LoadingIndicator aria-label="読み込み中" />
            管理情報を読み込み中です…
        </div>
    )
}

export function ErrorMessage({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <div className="rounded-m3-lg bg-[color:var(--mtrl-sys-color-error-container)] p-5 text-sm font-bold text-[color:var(--mtrl-sys-color-on-error-container)]">
            <p>{message}</p>
            <Button
                variant="text"
                className="mt-3 [--mtrl-button-text-color:var(--mtrl-sys-color-on-error-container)]"
                onClick={onRetry}
            >
                再試行
            </Button>
        </div>
    )
}

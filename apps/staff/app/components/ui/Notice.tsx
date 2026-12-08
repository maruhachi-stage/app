import { FiX } from 'react-icons/fi'

/** 操作結果などを画面上部に出すお知らせ。 */
export function Notice({ message, onClose }: { message: string; onClose: () => void }) {
    if (!message) return null
    return (
        <div
            role="status"
            className="mb-6 flex items-start justify-between gap-3 rounded-md border border-admin-accent/60 bg-admin-muted px-4 py-3 text-sm"
        >
            <p>{message}</p>
            <button
                type="button"
                aria-label="お知らせを閉じる"
                onClick={onClose}
                className="text-admin-muted-foreground hover:text-admin-foreground"
            >
                <FiX />
            </button>
        </div>
    )
}

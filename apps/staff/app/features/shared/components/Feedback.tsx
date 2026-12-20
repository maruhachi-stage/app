import { Snackbar } from 'material/react'

/** 操作結果などを画面下部に出すお知らせ。M3 の Snackbar に統一する。 */
export function Feedback({ message, onClose }: { message: string | null; onClose: () => void }) {
    return (
        <Snackbar
            open={Boolean(message)}
            message={message ?? ''}
            duration="short"
            onClose={onClose}
        />
    )
}

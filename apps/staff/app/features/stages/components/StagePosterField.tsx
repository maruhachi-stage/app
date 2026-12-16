import { Button } from 'material/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
    POSTER_TYPES,
    posterFileError,
    type PosterChange,
} from '~/features/stages/model/stage-edit'

/** ポスターの選択。保存するまではプレビューだけ変え、アップロードは保存時に行う。 */
export function StagePosterField({
    currentUrl,
    title,
    value,
    disabled,
    onChange,
}: {
    currentUrl: string | null
    title: string
    value: PosterChange
    disabled: boolean
    onChange: (value: PosterChange) => void
}) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [error, setError] = useState('')
    const file = value.kind === 'replace' ? value.file : null
    const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])

    useEffect(() => {
        if (!previewUrl) return
        return () => URL.revokeObjectURL(previewUrl)
    }, [previewUrl])

    const shown = value.kind === 'remove' ? null : (previewUrl ?? currentUrl)

    function select(selected: File | undefined) {
        // 同じファイルを選び直しても change が起きるよう、値は毎回空にする
        if (inputRef.current) inputRef.current.value = ''
        if (!selected) return
        const message = posterFileError(selected)
        setError(message ?? '')
        if (!message) onChange({ kind: 'replace', file: selected })
    }

    return (
        <div className="flex gap-4 text-sm font-bold">
            <PosterPreview url={shown} title={title} />
            <div className="grid content-start gap-2">
                <p className="text-admin-muted-foreground">ポスター</p>
                <PosterActions
                    value={value}
                    hasCurrent={currentUrl !== null}
                    disabled={disabled}
                    onPick={() => inputRef.current?.click()}
                    onChange={onChange}
                />
                <p className="text-xs font-normal text-admin-muted-foreground">
                    JPEG・PNG・WebP、5MBまで。保存したときに反映されます。
                </p>
                {error && (
                    <p role="alert" className="text-admin-danger">
                        {error}
                    </p>
                )}
                <input
                    ref={inputRef}
                    type="file"
                    accept={POSTER_TYPES.join(',')}
                    aria-label="ポスター画像"
                    hidden
                    onChange={(event) => select(event.target.files?.[0])}
                />
            </div>
        </div>
    )
}

/** 選び直しと、変更の取り消し（変えていなければ外す）。 */
function PosterActions({
    value,
    hasCurrent,
    disabled,
    onPick,
    onChange,
}: {
    value: PosterChange
    hasCurrent: boolean
    disabled: boolean
    onPick: () => void
    onChange: (value: PosterChange) => void
}) {
    const secondary =
        value.kind !== 'keep'
            ? { label: '元に戻す', next: { kind: 'keep' } as const }
            : hasCurrent
              ? { label: '外す', next: { kind: 'remove' } as const }
              : null
    return (
        <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outlined" size="s" disabled={disabled} onClick={onPick}>
                画像を選ぶ
            </Button>
            {secondary && (
                <Button
                    type="button"
                    variant="text"
                    size="s"
                    disabled={disabled}
                    onClick={() => onChange(secondary.next)}
                >
                    {secondary.label}
                </Button>
            )}
        </div>
    )
}

function PosterPreview({ url, title }: { url: string | null; title: string }) {
    if (!url) {
        return (
            <div className="grid aspect-3/4 w-24 shrink-0 place-items-center rounded-m3-md bg-admin-muted text-xs text-admin-muted-foreground">
                未登録
            </div>
        )
    }
    return (
        <img
            src={url}
            alt={`${title}のポスター`}
            className="aspect-3/4 w-24 shrink-0 rounded-m3-md object-cover"
        />
    )
}

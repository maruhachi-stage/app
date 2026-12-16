import { Button } from 'material/react'
import { useState, type KeyboardEvent } from 'react'
import { FiX } from 'react-icons/fi'
import { addTag, TAG_LIMIT, TAG_MAX_LENGTH } from '~/features/stages/model/stage-edit'

/**
 * タグの入力。Enter か「追加」で足し、× で外す。入力中の Enter はフォームを送信しない。
 * 候補にはほかの作品で使われているタグを出す。
 */
export function StageTagsField({
    tags,
    suggestions,
    disabled,
    onChange,
}: {
    tags: readonly string[]
    suggestions: readonly string[]
    disabled: boolean
    onChange: (tags: string[]) => void
}) {
    const [input, setInput] = useState('')
    const [error, setError] = useState('')

    function add() {
        const result = addTag(tags, input)
        setError(result.error ?? '')
        if (result.error) return
        onChange(result.tags)
        setInput('')
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        // 変換確定の Enter ではタグを足さない
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
        event.preventDefault()
        add()
    }

    return (
        <div className="grid gap-2 text-sm font-bold">
            <label htmlFor="stage-tag-input" className="text-admin-muted-foreground">
                タグ（{TAG_LIMIT}個まで）
            </label>
            <TagChips
                tags={tags}
                disabled={disabled}
                onRemove={(tag) => onChange(tags.filter((item) => item !== tag))}
            />
            <div className="flex items-center gap-2">
                <input
                    id="stage-tag-input"
                    value={input}
                    list="stage-tag-suggestions"
                    maxLength={TAG_MAX_LENGTH}
                    placeholder="例: アクション"
                    disabled={disabled}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleKeyDown}
                    className="h-10 min-w-0 flex-1 rounded-m3-sm border border-(--mtrl-sys-color-outline) bg-transparent px-3 font-normal text-admin-foreground outline-none placeholder:text-admin-muted-foreground focus:border-(--mtrl-sys-color-primary) focus:shadow-[0_0_0_1px_var(--mtrl-sys-color-primary)]"
                />
                <Button type="button" variant="outlined" size="s" disabled={disabled} onClick={add}>
                    追加
                </Button>
            </div>
            <datalist id="stage-tag-suggestions">
                {suggestions
                    .filter((tag) => !tags.includes(tag))
                    .map((tag) => (
                        <option key={tag} value={tag} />
                    ))}
            </datalist>
            {error && (
                <p role="alert" className="text-admin-danger">
                    {error}
                </p>
            )}
        </div>
    )
}

/** 付けたタグ。× で外す。 */
function TagChips({
    tags,
    disabled,
    onRemove,
}: {
    tags: readonly string[]
    disabled: boolean
    onRemove: (tag: string) => void
}) {
    if (tags.length === 0) return null
    return (
        <ul className="flex flex-wrap gap-2" aria-label="付けたタグ">
            {tags.map((tag) => (
                <li
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-m3-full bg-admin-muted py-1 pr-1 pl-3 text-xs"
                >
                    {tag}
                    <button
                        type="button"
                        aria-label={`タグ「${tag}」を外す`}
                        disabled={disabled}
                        onClick={() => onRemove(tag)}
                        className="grid size-5 place-items-center rounded-m3-full hover:bg-admin-border"
                    >
                        <FiX aria-hidden />
                    </button>
                </li>
            ))}
        </ul>
    )
}

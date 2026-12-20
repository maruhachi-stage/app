import { Button, Dialog } from 'material/react'
import { useState, type FormEvent } from 'react'
import { STAGE_TYPE_LABEL, type Stage } from '~/features/stages/model/stage'
import {
    StageEditFields,
    type StageFieldsProps,
} from '~/features/stages/components/StageEditFields'
import { StagePosterField } from '~/features/stages/components/StagePosterField'
import { StageTagsField } from '~/features/stages/components/StageTagsField'
import type { StageUpdate } from '~/features/stages/model/stage-detail'
import type { PosterChange } from '~/features/stages/model/stage-edit'
import { ApiError } from '~/lib/api-client'

/** 保存に失敗したときの表示。API のメッセージは英語なので画面では使わない。 */
function saveErrorMessage(cause: unknown): string {
    if (cause instanceof ApiError) {
        if (cause.status === 403) return 'この作品を編集する権限がありません'
        if (cause.status === 400) return '入力内容を確認してください'
        if (cause.status === 413) return '画像は5MB以下にしてください'
        if (cause.status === 415) return 'JPEG・PNG・WebP の画像を選んでください'
    }
    return '保存に失敗しました。時間をおいてもう一度お試しください'
}

/** 入力欄の値を API に送る形にする。 */
function toStageUpdate(
    stage: Stage,
    values: Omit<StageUpdate, 'durationMin' | 'playwright' | 'director'> & {
        durationMin: string
        playwright: string
        director: string
    },
): StageUpdate {
    return {
        title: values.title.trim(),
        description: values.description.trim(),
        durationMin: Number(values.durationMin),
        status: values.status,
        // 種別に無い欄はフォームに出さないので、登録済みの値をそのまま送る
        playwright: stage.type === 'event' ? stage.playwright : values.playwright || null,
        director: stage.type === 'event' ? stage.director : values.director || null,
        tags: values.tags,
    }
}

/** 作品の基本情報の編集。保存に失敗したら入力を残したままエラーを出す。 */
export function StageEditDialog({
    stage,
    status,
    tagSuggestions,
    onClose,
    onSave,
}: {
    stage: Stage
    status: StageUpdate['status']
    tagSuggestions: readonly string[]
    onClose: () => void
    onSave: (input: StageUpdate, poster: PosterChange) => Promise<void>
}) {
    const [saving, setSaving] = useState(false)
    const [poster, setPoster] = useState<PosterChange>({ kind: 'keep' })
    const [tags, setTags] = useState(stage.tags)
    const [error, setError] = useState('')
    const [title, setTitle] = useState(stage.title)
    const [description, setDescription] = useState(stage.description)
    const [durationMin, setDurationMin] = useState(String(stage.durationMin))
    const [statusValue, setStatusValue] = useState(status)
    const [playwright, setPlaywright] = useState(stage.playwright ?? '')
    const [director, setDirector] = useState(stage.director ?? '')

    async function save() {
        if (!title.trim()) {
            setError('タイトルを入力してください')
            return
        }
        setSaving(true)
        setError('')
        try {
            const values = { title, description, durationMin, playwright, director, tags }
            await onSave(toStageUpdate(stage, { ...values, status: statusValue }), poster)
        } catch (cause) {
            setError(saveErrorMessage(cause))
            setSaving(false)
        }
    }

    function close() {
        if (!saving) onClose()
    }

    const fields: StageFieldsProps = {
        stage,
        title,
        onTitleChange: setTitle,
        description,
        onDescriptionChange: setDescription,
        durationMin,
        onDurationMinChange: setDurationMin,
        status: statusValue,
        onStatusChange: setStatusValue,
        playwright,
        onPlaywrightChange: setPlaywright,
        director,
        onDirectorChange: setDirector,
    }

    return (
        <StageEditView
            {...fields}
            headline={`${STAGE_TYPE_LABEL[stage.type]}情報の編集`}
            saving={saving}
            error={error}
            extras={{
                poster,
                onPosterChange: setPoster,
                tags,
                onTagsChange: setTags,
                tagSuggestions,
            }}
            onClose={close}
            onSubmit={(event) => {
                event.preventDefault()
                void save()
            }}
            onSave={() => void save()}
        />
    )
}

/** 基本情報の入力欄とは別に持つ、ポスターとタグ。 */
type StageEditExtras = {
    poster: PosterChange
    onPosterChange: (value: PosterChange) => void
    tags: string[]
    onTagsChange: (value: string[]) => void
    tagSuggestions: readonly string[]
}

type StageEditViewProps = StageFieldsProps & {
    headline: string
    saving: boolean
    error: string
    extras: StageEditExtras
    onClose: () => void
    onSubmit: (event: FormEvent<HTMLFormElement>) => void
    onSave: () => void
}

function StageEditView({
    headline,
    saving,
    error,
    extras,
    onClose,
    onSubmit,
    onSave,
    ...fields
}: StageEditViewProps) {
    return (
        <Dialog
            open
            headline={headline}
            onClose={onClose}
            no-close-on-escape={saving}
            no-close-on-scrim-click={saving}
        >
            <form onSubmit={onSubmit} className="grid gap-4">
                <StagePosterField
                    currentUrl={fields.stage.thumbnailUrl}
                    title={fields.stage.title}
                    value={extras.poster}
                    disabled={saving}
                    onChange={extras.onPosterChange}
                />
                <StageEditFields {...fields} />
                <StageTagsField
                    tags={extras.tags}
                    suggestions={extras.tagSuggestions}
                    disabled={saving}
                    onChange={extras.onTagsChange}
                />
                <p className="text-xs text-admin-muted-foreground">
                    上映時間を変えても、登録済みの上映の時刻は変わりません。
                </p>
                {error && (
                    <p role="alert" className="text-sm font-bold text-admin-danger">
                        {error}
                    </p>
                )}
                {/* 入力欄で Enter を押したときの送信先。M3 のボタンは既定の送信ボタンにならない */}
                <button type="submit" hidden disabled={saving} />
            </form>
            <Button slot="actions" variant="text" onClick={onClose} disabled={saving}>
                キャンセル
            </Button>
            <Button slot="actions" variant="filled" onClick={onSave} disabled={saving}>
                {saving ? '保存中…' : '保存'}
            </Button>
        </Dialog>
    )
}

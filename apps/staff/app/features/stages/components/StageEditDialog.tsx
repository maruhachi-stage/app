import { Button } from 'material/react'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { STAGE_STATUS_LABEL, STAGE_TYPE_LABEL, type Stage } from '~/features/stages/model/stage'
import type { StageUpdate } from '~/features/stages/model/stage-detail'
import { ApiError } from '~/lib/api-client'

/** 保存に失敗したときの表示。API のメッセージは英語なので画面では使わない。 */
function saveErrorMessage(cause: unknown): string {
    if (cause instanceof ApiError) {
        if (cause.status === 403) return 'この作品を編集する権限がありません'
        if (cause.status === 404) return '作品が見つかりません。一覧から開き直してください'
        if (cause.status === 400) return '入力内容を確認してください'
    }
    return '保存に失敗しました。時間をおいてもう一度お試しください'
}

/** 作品の基本情報の編集。保存に失敗したら入力を残したままエラーを出す。 */
export function StageEditDialog({
    stage,
    status,
    onClose,
    onSave,
}: {
    stage: Stage
    status: StageUpdate['status']
    onClose: () => void
    onSave: (input: StageUpdate) => Promise<void>
}) {
    const ref = useRef<HTMLDialogElement>(null)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        ref.current?.showModal()
    }, [])

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        const text = (name: string) => String(form.get(name) ?? '').trim()
        if (!text('title')) {
            setError('タイトルを入力してください')
            return
        }
        setSaving(true)
        setError('')
        try {
            await onSave({
                title: text('title'),
                description: text('description'),
                durationMin: Number(text('durationMin')),
                status: text('status') as StageUpdate['status'],
                // 種別に無い欄はフォームに出さないので、登録済みの値をそのまま送る
                playwright: form.has('playwright') ? text('playwright') || null : stage.playwright,
                director: form.has('director') ? text('director') || null : stage.director,
            })
        } catch (cause) {
            setError(saveErrorMessage(cause))
            setSaving(false)
        }
    }

    return (
        <dialog
            ref={ref}
            // 保存中に閉じると、失敗しても伝えられないため閉じさせない。ブラウザは Esc の
            // キャンセルを続けては止めさせないので、閉じてしまったら開き直す
            onCancel={(event) => {
                if (saving) event.preventDefault()
            }}
            onClose={() => {
                if (saving) ref.current?.showModal()
                else onClose()
            }}
            aria-labelledby="stage-edit-title"
            className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-2xl border border-admin-border bg-admin-surface p-0 text-admin-foreground backdrop:bg-black/60"
        >
            <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4 p-6">
                <h2 id="stage-edit-title" className="text-lg font-black">
                    {STAGE_TYPE_LABEL[stage.type]}情報の編集
                </h2>
                <StageFields stage={stage} status={status} />
                {error && (
                    <p role="alert" className="text-sm font-bold text-admin-danger">
                        {error}
                    </p>
                )}
                {/* 入力欄で Enter を押したときの送信先。M3 のボタンは既定の送信ボタンにならない */}
                <button type="submit" hidden disabled={saving} />
                <div className="flex justify-end gap-2">
                    <Button variant="text" onClick={() => ref.current?.close()} disabled={saving}>
                        キャンセル
                    </Button>
                    <Button type="submit" variant="filled" disabled={saving}>
                        {saving ? '保存中…' : '保存'}
                    </Button>
                </div>
            </form>
        </dialog>
    )
}

/** 入力欄。値は送信時にフォームから読む。 */
function StageFields({ stage, status }: { stage: Stage; status: StageUpdate['status'] }) {
    return (
        <>
            <Field label="タイトル">
                <input
                    name="title"
                    defaultValue={stage.title}
                    required
                    maxLength={100}
                    className="input"
                />
            </Field>
            <Field label="あらすじ">
                <textarea
                    name="description"
                    defaultValue={stage.description}
                    maxLength={2000}
                    rows={6}
                    className="input h-auto py-2"
                />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="上映時間（分）">
                    <input
                        name="durationMin"
                        type="number"
                        defaultValue={stage.durationMin}
                        required
                        min={1}
                        max={600}
                        className="input"
                    />
                </Field>
                <Field label="公開状態">
                    <select name="status" defaultValue={status} className="input">
                        <option value="now_showing">{STAGE_STATUS_LABEL.now_showing}</option>
                        <option value="coming_soon">{STAGE_STATUS_LABEL.coming_soon}</option>
                    </select>
                </Field>
            </div>
            <CreditFields stage={stage} />
            <p className="text-xs text-admin-muted-foreground">
                上映時間を変えても、登録済みの上映の時刻は変わりません。
            </p>
        </>
    )
}

/** 種別ごとの担当者欄。映画は監督、演劇は脚本と演出、イベントは無し（項目が DB に無い）。 */
function CreditFields({ stage }: { stage: Stage }) {
    if (stage.type === 'event') return null
    const director = (
        <TextInput name="director" label={stage.type === 'movie' ? '監督' : '演出'}>
            {stage.director}
        </TextInput>
    )
    if (stage.type === 'movie') return director
    return (
        <div className="grid gap-4 sm:grid-cols-2">
            <TextInput name="playwright" label="脚本">
                {stage.playwright}
            </TextInput>
            {director}
        </div>
    )
}

function TextInput({
    name,
    label,
    children,
}: {
    name: string
    label: string
    children: string | null
}) {
    return (
        <Field label={label}>
            <input name={name} defaultValue={children ?? ''} maxLength={100} className="input" />
        </Field>
    )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="block space-y-1 text-sm font-bold">
            <span className="text-admin-muted-foreground">{label}</span>
            {children}
        </label>
    )
}

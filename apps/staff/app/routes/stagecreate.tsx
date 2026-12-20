import { Button } from 'material/react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { PageHeader } from '~/features/shared/components/PageHeader'
import { SelectField, TextField } from '~/features/shared/components/FormFields'
import { createStage } from '~/features/stages/api/create-stage'
import { ApiError } from '~/lib/api-client'

const TITLE_SUFFIX = 'マルハチステージ'

export function meta() {
    return [{ title: `ステージ追加 | ${TITLE_SUFFIX}` }]
}

function saveErrorMessage(cause: unknown): string {
    if (cause instanceof ApiError) {
        if (cause.status === 403) return 'この作品を登録する権限がありません'
        if (cause.status === 400) return '入力内容を確認してください'
    }
    return '登録に失敗しました。時間をおいてもう一度お試しください'
}

export default function StageNewPage() {
    const navigate = useNavigate()

    const [title, setTitle] = useState('')
    const [type, setType] = useState('movie')
    const [status, setStatus] = useState('coming_soon')
    const [durationMin, setDurationMin] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        if (saving) return

        const minutes = Number(durationMin)
        if (!title.trim() || !Number.isInteger(minutes) || minutes <= 0) {
            setError('タイトルと時間を正しく入力してください。')
            return
        }

        setSaving(true)
        setError('')

        try {
            await createStage({
                title: title.trim(),
                type: type as 'movie' | 'stage' | 'event',
                status: status as 'now_showing' | 'coming_soon',
                durationMin: minutes,
                description: '',
            })
            navigate('/stages')
        } catch (cause) {
            setError(saveErrorMessage(cause))
            setSaving(false)
        }
    }

    return (
        <div className="space-y-5">
            <title>{`ステージ追加 | ${TITLE_SUFFIX}`}</title>
            <PageHeader
                title="ステージ追加"
                description="上映・公演する作品情報を登録します"
                actions={
                    <Button variant="text" onClick={() => navigate('/stages')}>
                        一覧に戻る
                    </Button>
                }
            />

            <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl bg-[#191e28] p-6">
                <TextField
                    label="タイトル"
                    value={title}
                    onChange={setTitle}
                    required
                    maxLength={200}
                />

                <SelectField
                    label="種別"
                    value={type}
                    onChange={setType}
                    options={[
                        { value: 'movie', label: '映画' },
                        { value: 'stage', label: '演劇' },
                        { value: 'event', label: 'イベント' },
                    ]}
                />

                <SelectField
                    label="状態"
                    value={status}
                    onChange={setStatus}
                    options={[
                        { value: 'coming_soon', label: '公開予定' },
                        { value: 'now_showing', label: '上映中' },
                    ]}
                />

                <TextField
                    label="時間（分）"
                    type="number"
                    value={durationMin}
                    onChange={setDurationMin}
                    required
                    inputMode="numeric"
                />

                {error && (
                    <p role="alert" className="text-sm text-red-400">
                        {error}
                    </p>
                )}

                <div className="flex justify-end gap-3 border-t border-gray-700 pt-6">
                    <Button variant="text" onClick={() => navigate('/stages')}>
                        キャンセル
                    </Button>
                    <Button type="submit" disabled={saving}>
                        {saving ? '登録中...' : '登録'}
                    </Button>
                </div>
            </form>
        </div>
    )
}

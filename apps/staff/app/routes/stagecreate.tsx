import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { PageHeader } from '~/components/ui/ManagementUi'
import { createStage } from '~/features/stages/api/create-stage'

export default function StageNewPage() {
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [type, setType] = useState('movie')
  const [status, setStatus] = useState('coming_soon')
  const [durationMin, setDurationMin] = useState('')
  const [visibility, setVisibility] = useState('public')

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')


    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()

        if (saving) return

        const minutes = Number(durationMin)

        if (
            !title.trim() ||
            !Number.isInteger(minutes) ||
            minutes <= 0
        ) {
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
            setError(
            cause instanceof Error
                ? cause.message
                : '作品の登録に失敗しました。'
            )
        } finally {
            setSaving(false)
        }
    }

  const inputClass =
    'w-full rounded-lg border border-gray-700 bg-[#11151d] px-4 py-3 text-white outline-none focus:border-green-600'

  const labelClass = 'mb-2 block text-sm font-bold text-gray-300'

  return (
    <div className="space-y-5">
      <PageHeader
        title="ステージ追加"
        description="上映・公演する作品情報を登録します"
        action={
          <Link to="/stages" className="secondary-button">
            一覧に戻る
          </Link>
        }
      />

      <div className="rounded-2xl bg-[#191e28] p-6">
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* タイトル */}
          <div>
            <label htmlFor="stage-title" className={labelClass}>
              タイトル <span className="text-red-400">*</span>
            </label>
            <input
              id="stage-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="作品タイトルを入力"
              className={inputClass}
              required
              maxLength={200}
            />
          </div>

          {/* 種別 */}
          <div>
            <label htmlFor="stage-type" className={labelClass}>
              種別 <span className="text-red-400">*</span>
            </label>
            <select
              id="stage-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className={inputClass}
              required
            >
                <option value="movie">映画</option>
                <option value="stage">演劇</option>
                <option value="event">イベント</option>
            </select>
          </div>

          {/* 状態 */}
          <div>
            <label htmlFor="stage-status" className={labelClass}>
              状態 <span className="text-red-400">*</span>
            </label>
            <select
              id="stage-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={inputClass}
              required
            >
                <option value="coming_soon">公開予定</option>
                <option value="now_showing">上映中</option>
            </select>
          </div>

          {/* 時間 */}
          <div>
            <label htmlFor="stage-duration" className={labelClass}>
              時間（分） <span className="text-red-400">*</span>
            </label>
            <input
              id="stage-duration"
              type="number"
              min="1"
              step="1"
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
              placeholder="例：120"
              className={inputClass}
              required
            />
          </div>

          {/* 公開範囲 */}
          <div>
            <label htmlFor="stage-visibility" className={labelClass}>
              公開範囲 <span className="text-red-400">*</span>
            </label>
            <select
              id="stage-visibility"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              className={inputClass}
              required
            >
              <option value="public">公開</option>
              <option value="private">非公開</option>
            </select>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
                {error}
            </p>
            )}

          {/* 操作ボタン */}
          <div className="flex justify-end gap-3 border-t border-gray-700 pt-6">
            <button
              type="button"
              onClick={() => navigate('/stages')}
              className="secondary-button"
            >
              キャンセル
            </button>

            <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#005c38] px-6 py-3 font-bold text-white transition-colors hover:bg-[#007a4a] disabled:opacity-50"
                >
                {saving ? '登録中...' : '登録'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

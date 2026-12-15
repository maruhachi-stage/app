import { SelectField, TextField } from '~/features/shared/components/FormFields'
import { STAGE_STATUS_LABEL, type Stage } from '~/features/stages/model/stage'
import type { StageUpdate } from '~/features/stages/model/stage-detail'

export type StageFieldsProps = {
    stage: Stage
    title: string
    onTitleChange: (value: string) => void
    description: string
    onDescriptionChange: (value: string) => void
    durationMin: string
    onDurationMinChange: (value: string) => void
    status: StageUpdate['status']
    onStatusChange: (value: StageUpdate['status']) => void
    playwright: string
    onPlaywrightChange: (value: string) => void
    director: string
    onDirectorChange: (value: string) => void
}

/** 入力欄。値は上の Dialog が state で持つ。 */
export function StageEditFields({
    stage,
    title,
    onTitleChange,
    description,
    onDescriptionChange,
    durationMin,
    onDurationMinChange,
    status,
    onStatusChange,
    playwright,
    onPlaywrightChange,
    director,
    onDirectorChange,
}: StageFieldsProps) {
    return (
        <>
            <TextField
                label="タイトル"
                value={title}
                onChange={onTitleChange}
                required
                maxLength={100}
            />
            <TextField
                label="あらすじ"
                value={description}
                onChange={onDescriptionChange}
                maxLength={2000}
            />
            <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                    label="上映時間（分）"
                    type="number"
                    value={durationMin}
                    onChange={onDurationMinChange}
                    required
                    inputMode="numeric"
                />
                <SelectField
                    label="公開状態"
                    value={status}
                    onChange={(value) => onStatusChange(value as StageUpdate['status'])}
                    options={[
                        { value: 'now_showing', label: STAGE_STATUS_LABEL.now_showing },
                        { value: 'coming_soon', label: STAGE_STATUS_LABEL.coming_soon },
                    ]}
                />
            </div>
            {stage.type === 'event' ? null : stage.type === 'movie' ? (
                <TextField
                    label="監督"
                    value={director}
                    onChange={onDirectorChange}
                    maxLength={100}
                />
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                        label="脚本"
                        value={playwright}
                        onChange={onPlaywrightChange}
                        maxLength={100}
                    />
                    <TextField
                        label="演出"
                        value={director}
                        onChange={onDirectorChange}
                        maxLength={100}
                    />
                </div>
            )}
        </>
    )
}

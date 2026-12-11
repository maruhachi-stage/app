import { stageItems } from '~/features/stages/mock/data'
export type { Stage } from '~/features/stages/model/stage'
export async function getStages() {
    return Promise.resolve(stageItems)
}

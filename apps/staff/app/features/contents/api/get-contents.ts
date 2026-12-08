import { contentItems } from '~/features/contents/mock/data'
export type { ContentItem } from '~/features/contents/mock/data'
export async function getContents() {
    return Promise.resolve(contentItems)
}

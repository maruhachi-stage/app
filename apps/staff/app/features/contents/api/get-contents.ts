import { contentItems } from '~/features/contents/mock/data'
export type { ContentItem } from '~/features/contents/model/content'
export async function getContents() {
    return Promise.resolve(contentItems)
}

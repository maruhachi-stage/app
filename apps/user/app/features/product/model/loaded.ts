// 読み込み済みの結果と、どのリクエストに対する結果かを保持する型。
// loading / error / data はこの key との一致から導出し、effect 内での同期的な setState を避ける。
export type Loaded<T> = {
    key: string
    data: T
    error: string
}

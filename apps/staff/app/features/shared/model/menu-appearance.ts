/**
 * 行末メニューの削除項目をエラー色にするためのスタイル。
 * M3 のメニューは項目ごとの色指定を持たず、公開されている part にも
 * 構造の疑似クラス（:last-child など）を付けられないため、最後の項目だけを
 * メニューの shadow DOM 内で色替えする。文言とアイコンで参照する変数が違う。
 */
export const DANGER_MENU_ITEM_CSS = `
.mtrl-menu__item:last-child {
    --mtrl-menu-label: var(--mtrl-sys-color-error);
    --mtrl-menu-supporting: var(--mtrl-sys-color-error);
}
`

# web-components-ui-only

`app/components/` に置けるのは `ui/` 配下だけ。barrel の `index.ts` は `web-no-barrel-file` が禁止する。

```text
// NG: app/components/Button.tsx, app/components/layouts/MainLayout.tsx
// OK: app/components/ui/Button.tsx
```

## 直し方

domain を知らない primitive は `app/components/ui/` へ、feature 固有の component はその feature の `components/` へ戻す。feature をまたぐレイアウトは `app/routes/` に置く。

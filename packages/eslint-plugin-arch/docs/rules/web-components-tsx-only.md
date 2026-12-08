# web-components-tsx-only

`components/` 配下は `.tsx` のみ。`.ts` のロジックファイルを混入させない（`index.ts` 自体は `web-no-barrel-file` が禁止するので、このルールは報告しない）。

```text
// NG: components/display-helper.ts
// OK: components/TodoList.tsx, model/todo.ts
```

## 直し方

表示用コンポーネントは `.tsx` にし、純粋関数・整形ロジック・型は `model/` か `lib/` へ移す。

# web-components-tsx-only

`components/` 配下は `.tsx` のみ（`index.ts` を除く）。`.ts` のロジックファイルを混入させない。

```text
// NG: components/display-helper.ts
// OK: components/TodoList.tsx, model/todo.ts
```

## 直し方

表示用コンポーネントは `.tsx` にし、純粋関数・整形ロジック・型は `model/` か `lib/` へ移す。

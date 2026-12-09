# web-no-barrel-file

`index.ts` / `index.tsx` の再輸出（barrel）を置かない。参照する側がファイルを名指しする。

```text
// NG: app/components/ui/index.ts, app/features/todos/model/index.ts
// OK: app/components/ui/Button.tsx, app/features/todos/model/todo.ts
```

## 直し方

`import { Button } from '~/components/ui'` を `import { Button } from '~/components/ui/Button'` に変える。既存の import を全部書き換えたうえで index.ts を消す。`app/routes/**/index.tsx` は React Router の index route なので対象外。

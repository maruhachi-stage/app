# eslint-plugin-arch

Hono + React Router の層と依存方向を検査する ESLint プラグイン。ルール一覧は `src/index.js`、各ルールの意図と直し方は `docs/rules/*.md`。

## スコープ判定

ルールは「**アプリのルートからの相対パス**」で対象を決める。アプリのルートは、そのファイルから上へ辿って最初に見つかる `package.json` を持つディレクトリ。

- `apps/api/src/application/...` は `src/application/...`、`apps/web/app/features/...` は `app/features/...` として判定する
- リポジトリのルートが `app` のような名前でも、api のファイルが web ルールに一致しない
- `package.json` を持たない仮想パス (RuleTester の `/repo/app/...` など) は、`/src/` か `/app/` の手前をルートとみなす

パス判定は `src/rules/_helper.js` の `relPath(context)` に集約している。ルールを追加するときは `context.filename` を直接読まず `relPath(context)` を使う。

## 公開面

`index.ts` の barrel は置かない（`app/features/**` と `app/components/**`。`app/routes/**/index.tsx` はルーターの index route なので対象外）。他 feature を参照してよいのは `pages/` `components/` `model/` だけで、共有したくなったものは `features/shared/` へ上げる。詳細は各ルールの doc を参照。

## サイズ上限

`configs.recommended` はルールのほかに `max-lines` 200・`max-lines-per-function` 80・`complexity` 10 も配る。案件で緩めるときはこの3つだけ上書きする。

## 検証

```bash
npm test       # ルール単体 + スコープ判定 + templates が自分のルールを満たすこと
npm run check  # format:check + lint + typecheck
```

`test/scope.test.mjs` はルールごとの対象範囲を、`test/templates.test.mjs` は `templates/` の実ファイルを実際に lint して違反0件を検証する。ルールの対象範囲を変えたら前者の表も更新する。

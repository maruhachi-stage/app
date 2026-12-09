# web-no-lib-bloat

`app/lib/` は `api-client` / `api-client-error` / `client-error` / `cn` のみ（`*.test.ts` は同居可）。許可名は rule option の `allow` で差し替えられる。

```text
// NG: app/lib/extra-helper.ts
// OK: app/lib/api-client.ts, app/lib/api-client.test.ts
```

## 直し方

整形・日付・文字列処理は feature の `model/` か `app/features/shared/`、環境値は `app/config/env.ts` へ移す。全 feature 共通の技術処理なら `allow` に足してレビューに出す。

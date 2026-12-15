# apps/staff

映画館スタッフ向けの Web アプリケーションです。React Router v7、TypeScript、TailwindCSS v4 で構成しています。

npm の依存関係はリポジトリルートで `npm.cmd install` を1回実行すると、npm workspaces により3アプリ分がまとめてインストールされます。

## 主な画面

- ログイン（ユーザーID・パスワード・メールOTP。認証後に `/staff/auth/me` でセッションを確認し、未認証ならログイン画面へ戻す）
- トップ（管理メニューのタイル。メニューは `app/config/admin-menu.ts` で定義し、未実装の画面は `/coming-soon/:menuKey` へ遷移）
- ユーザ管理・ロール管理・料金設定（`/users`、`/roles`、`/pricing`）。API（#83）ができるまでは各 feature の `mock/` のダミーデータを表示し、保存などの操作は画面上だけに反映する
- ダッシュボード（`/dashboard`）
- 座席レイアウト（`/seat-layouts`）

画面デザインは Figma（hal-cinema）に合わせています。現在はダークテーマ固定で、`app/config/theme.ts` の `FIXED_THEME_MODE` を `null` にするとテーマ切り替えが戻ります。

## Development

```bash
npm run dev
```

標準の開発 URL は `http://localhost:3040` です。バックエンドは `http://localhost:3080` で起動してください。

## 認証

ユーザーIDとパスワードを検証したあと、登録済みメールアドレスへ6桁のOTPを送信します。
ローカル開発では OTP が常に `111111` に固定されます（`apps/api/wrangler.jsonc`）。`RESEND_API_KEY` が未設定ならメールは送らず、バックエンドのコンソールへ出力します。
本番はランダムな OTP です（GitHub Actions の Variables に `FIXED_OTP_CODE` を設定した場合だけ固定されます）。
セッションは `HttpOnly` Cookie（`maruhachi_stage_staff_session`）で保持します。

パスワードは平文で保存します。ローカルでは、`apps/api` の `npm run db:setup` で開発用アカウントが作られます（作り直すときは `npm run db:seed:dev-staff`）。

| ユーザーID | パスワード | ロール |
| ---------- | ---------- | ------ |
| `admin`    | `password` | 管理者 |

本番の初期アカウントはバックエンドで作成します（開発用アカウントは本番には作られません）。

```bash
cd ../api
npm run db:bootstrap-staff
```

## API prefix

`VITE_API_VERSION` で API 接頭辞を切り替えます。既定は `v1`（`/api/v1`）で、`legacy` を指定すると `/api` を使用します。

## Deployment

Cloudflare Pages へ **SPA として** 静的配信します（`react-router.config.ts` は `ssr: false`）。

```bash
npm run build
npx wrangler pages deploy build/client --project-name maruhachi-stage-staff --branch main --config wrangler.toml
```

- `wrangler.toml` の `pages_build_output_dir` は `build/client`
- `public/_redirects` の `/* /index.html 200` で SPA フォールバック
- `public/_routes.json` で Pages Functions を `/api/*` だけに絞る
- `functions/api/[[path]].ts` は `API` サービスバインディングで Worker を直接呼び、ブラウザから見ると同一オリジンのままにする

API Worker は `workers.dev` を公開せず、Pages の Access を通過したリクエストだけを受けます。

## Validation

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
```

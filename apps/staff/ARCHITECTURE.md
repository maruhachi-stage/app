# ARCHITECTURE.md

## 対象アプリケーション

この文書はスタッフ向けWebアプリケーションである`staff`を対象とする。利用者向け画面の方針は`user/ARCHITECTURE.md`を参照する。

## 概要

React Router v7で構成するSPAである。4層で責務を分け、機能ごとのコードは`app/features/`にまとめる。

## 4層と依存方向

```text
Presentation → Application → Domain
                     ↓
              Infrastructure → Domain
```

- Domainは他の層に依存しない。
- PresentationはApplicationとDomainを利用できる。
- ApplicationはDomainとInfrastructureを利用できる。
- InfrastructureはDomainを利用できる。

## 配置

### Feature内

一つのFeatureだけで使うコードは`app/features/<feature>/`に置く。

```text
app/features/<feature>/
├── pages/          # Presentation。routeから呼ばれる画面
├── components/     # Presentation。Feature固有の表示
├── hooks/          # Application。1ファイル1フック（use* のみ）
├── model/          # Domain。型・純粋な検証・業務ルール
├── api/            # Infrastructure。外部I/O、dto、mapper
└── mock/           # Infrastructure。開発用の代替実装
```

Feature直下にfileを置かない。どの層か決まらないものは置き場所を決めてから書く。`index.ts`（barrel）は置かず、参照する側がfileを名指しする。

### Feature外

Feature外にはRouteの境界、シェル、複数Featureで使うコード、技術的な共通処理だけを置く。

| Path                           | 配置するもの                                                       |
| ------------------------------ | ------------------------------------------------------------------ |
| `app/routes.ts`                | URLとRoute moduleの登録                                            |
| `app/routes/`                  | route module（`clientLoader`、meta、ErrorBoundary）                |
| `app/routes/<group>/frame.tsx` | layout route。Header/Footerで配下の画面を包む                      |
| `app/routes/<group>/`          | シェル専用の部品（`header.tsx` など、他Featureのhookを使ってよい） |
| `app/components/ui/`           | Domain非依存のprimitiveのみ。Featureを参照しない                   |
| `app/features/shared/`         | 複数Featureで使う型・関数・hook・Context                           |
| `app/lib/`                     | `api-client.ts`とそのテスト                                        |
| `app/providers/`               | 画面全体のProvider（テーマ等）                                     |
| `app/config/`                  | ビルド時の設定値                                                   |
| `public/`                      | 静的asset                                                          |

`app/components/`直下にfileを置かない（`ui/`のみ）。`app/hooks/`、`app/types/`、`app/utils/`は作らない。Feature固有はFeature内へ、複数Featureで使うものは`app/features/shared/`へ置く。

Featureをまたいで参照してよいのは`pages/`、`components/`、`model/`だけである。`hooks/`や`api/`は他Featureから参照しない。アプリ共通のシェル（Header、Footer、layout）はFeatureではないので`app/routes/`に置く。

## Lint

配置と依存方向は`packages/eslint-plugin-arch`の28ルールで機械的に検査する。`npm run lint`は`--max-warnings=0`で失敗するため、ルールの一覧と意図はプラグインの`docs/rules/`を正本とする。

- 1ファイル200行、1関数80行、複雑度10を上限とする。既存の超過分は`eslint.config.js`にfileを列挙して緩めてあり、分割したらその行を消す。
- `as any`、他Featureの内部file、barrel、`app/lib/`の追加、DTOの持ち出しを禁止する。
- `app/routes/**`と`app/root.tsx`だけは、React Routerがloader/metaのexportを要求するため`react-refresh/only-export-components`を無効化している。

## 共通ルール

- 必要なdirectoryだけ作る。
- Importは`~/`aliasを使う。
- 1fileに1つの責務を持たせる。
- 他Featureを参照してよいのは`pages/`、`components/`、`model/`のみ。
- 循環依存を作らない。
- Secret、DB client、Node.js専用APIを含めない。
- 公開できない値を`VITE_`環境変数へ設定しない。

## 各層のルール

### Presentation

- Route moduleは`clientLoader`、`clientAction`、meta、ErrorBoundary、Pageの呼び出しに限定する。
- Path、search params、`clientLoader`のデータはRouteが持つ。
- Pageとcomponentには画面の表示と入力処理を書く。
- Component内だけの状態はComponentが持つ。
- 業務ルールと外部I/Oは書かない。

### Application

- 一つの操作や状態は`hooks/`に置く。1ファイル1フック。
- 複数Componentにまたがる状態はHookが持つ。
- JSXと外部response型は書かない。

### Model（`model/`）

- 型、純粋な検証、業務ルールを書く。
- React、React Router、外部APIに依存しない。
- 外部データの`snake_case`は書かない。

### Infrastructure

- API呼び出しとresponse型は`api/`に置く。`dto/`は`mappers/`の中でだけ使い、外へ出さない。
- ResponseはDomainの型へ変換して返す。
- 共通のHTTP処理は`app/lib/api-client.ts`を使う。
- UI状態、業務ルール、複数処理の調整は書かない。

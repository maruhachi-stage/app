# web-hooks-file-naming

`hooks/` 配下は `use*` の名前で、1ファイル1フック。

```text
// NG: hooks/helper.ts, hooks/useAuth.ts に use* が2つ
// OK: hooks/useAuth.ts に useAuth が1つ
```

## 直し方

フックでない関数・型・定数は `model/` へ移す。複数のフックを1ファイルにまとめず、操作ごとに分ける。

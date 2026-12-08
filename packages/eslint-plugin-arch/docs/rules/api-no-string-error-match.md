# api-no-string-error-match

`error.message` の文字列比較でエラー分岐しない。

```ts
// NG
if (error.message === 'Todo not found') { ... }

// OK
if (error instanceof TodoNotFoundError) { ... }
```

## 直し方

`code` プロパティ付き Error クラスを定義し、`instanceof` または `switch (error.code)` で分岐する。

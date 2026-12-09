# api-controller-only-valid

controller は OpenAPI route の検証結果のみを `c.req.valid()` で受け取る。

```ts
// NG
const body = schema.safeParse(await c.req.json())

// OK
const body = c.req.valid('json')
```

## 直し方

`presentation/openapi/` の route schema に寄せ、controller 内の `safeParse` / `c.req.query` / `c.req.param` を削除する。

# web-no-routes-logic

`routes/` で `fetch()` を直接呼ばず、API 通信を業務コードとして直書きしない。

```tsx
// NG
const res = await fetch('/api/todos')

// OK
const api = createHttpTodoQueryApi(apiGet)
```

## 直し方

HTTP 通信は feature の `api/http` に閉じ込め、`routes/` は `clientLoader` での注入と Page 呼び出しのみに留める。

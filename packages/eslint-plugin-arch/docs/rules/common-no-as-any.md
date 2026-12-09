# common-no-as-any

`as any` で型を潰さない。`as const` や既知の型への断言は許可する。

```ts
// NG
const todo = input as any

// OK
const todo = toTodo(input as TodoDto)
```

## 直し方

外部から来る値は `unknown` で受けて型ガードか mapper で変換する。どうしても断言が要るなら、なぜ安全かを型で表す。

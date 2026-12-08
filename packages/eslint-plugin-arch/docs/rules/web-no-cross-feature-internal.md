# web-no-cross-feature-internal

他 feature を参照してよいのは `pages/` `components/` `model/` の3層だけ。`hooks/` `api/` `mock/` `test/` は参照しない。`features/shared/` は技術共通なので層を問わず参照してよい。

```text
// NG: import { useCart } from '~/features/cart/hooks/useCart';
// OK: import { cartTotal } from '~/features/cart/model/cart';
```

## 直し方

他 feature の hook や api を使いたくなったら、その処理を `app/features/shared/` へ上げる。feature 名だけの import（`~/features/todos`）は廃止したので、ファイルを名指しする。

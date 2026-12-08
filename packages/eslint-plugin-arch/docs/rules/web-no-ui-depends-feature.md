# web-no-ui-depends-feature

## なぜ落とすか

uiがfeatureを知ると汎用でなくなる。逆流禁止。

## 悪い例

app/components/uiからfeaturesをimportする。

## 良い例

uiはprimitivesのみ。domainはpropsで受け取る。

## 直し方

feature固有をuiから消し、features側へ戻せ。

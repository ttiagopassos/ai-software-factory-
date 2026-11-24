# Layout da home

Este diretório é o que o time publica para mudar a home sem uma versão nova do app.

- `schema.json` descreve o documento. O CI recusa o que estiver fora dele, inclusive um tipo que não seja `info_strip`, `category_shortcuts`, `collection_split`, `product_grid` ou `editorial_banner`.
- `home-layout.json` é o layout publicado. A URL estática, depois do merge na branch principal, é a deste arquivo em `main`.

`info_strip` e `collection_split` passam no schema e esta versão do app ainda não desenha esses dois. Eles somem na home até o próximo corte. Um tipo fora da lista quebra o CI.

O relógio da oferta é `clock.now` junto com `promo_strip.ends_at`. O app não usa a data solta do aparelho para encurtar ou estender a faixa.

Para validar na máquina:

```bash
cd apps/vitrine
npm run validate:layout
```

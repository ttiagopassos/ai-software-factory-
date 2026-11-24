# Tasks: Home modular

Corte Must e Should da spec de produto e da ux-spec. Faixa informativa e destaque de coleção ficam de fora.

- [x] Spec técnica em `plan.md` e este checklist.
- [x] Schema em `config/home-layout/schema.json` e JSON publicado. O CI recusa tipo fora do catálogo v1 e módulo sem id.
- [x] App Expo em `apps/vitrine`: faixa, header, hero, atalhos, vitrine em grade e carrossel, banner, PLP, PDP e placeholder Em breve.
- [x] Cache com TTL de 15 minutos, último layout válido e padrão embutido. Offline com aviso ou erro com "Tentar de novo".
- [x] Tipo não implementado é omitido em runtime com `unknown_type`. Layout ilegível da vitrine cai para grade.
- [x] Favorito gravado, "Adicionar à sacola" com aviso e número na aba, barra de cinco abas com só Início funcional.
- [x] Tracking dos eventos da ux-spec, preço `R$ 199,90`, alvos de 48 dp e microcopy em pt-BR.
- [x] Testes de unidade e de componente. Workflow de lint, typecheck, testes e validação do JSON.
- [ ] Faixa informativa (`info_strip`). Could, próximo corte. O schema aceita; o app omite.
- [ ] Destaque de coleção (`collection_split`). Could, próximo corte. O schema aceita; o app omite.
- [ ] EAS Update. Depende de `EXPO_TOKEN` cadastrado pelo Tiago.
- [ ] BrowserStack em aparelho real. Depende das credenciais cadastradas pelo Tiago.

# Tasks: Home modular

**Spec**: [spec.md](spec.md) · **UX**: [ux-spec.md](ux-spec.md) · **Plano**: [plan.md](plan.md)

Must e Should desta issue. Could fica de fora da tela.

## Documentos

- [x] `plan.md` com a stack do ADR 0001, o destino `vitrine://`, o registro de eventos e o TTL
- [x] `tasks.md`

## Layout versionado

- [x] Schema em `config/home-layout/schema/home-layout.schema.json`
- [x] JSON publicado em `config/home-layout/v1/home.json`
- [x] Fixtures válidas (Could) e inválidas (tipo desconhecido, sem id, JSON quebrado)
- [x] `scripts/validate-home-layout.mjs` no CI: publicado passa, inválido é recusado

## App

- [x] Expo SDK 58, TypeScript, em `apps/vitrine`
- [x] Home: faixa, header, hero, módulos, tab bar
- [x] Header some ao descer e volta ao subir; busca abre "Em breve"
- [x] Hero com pontos, 5 segundos, pausa e sem avanço automático com redução de movimento ou leitor de tela
- [x] Atalhos, vitrine em grade e em carrossel, banner editorial
- [x] Skeleton, módulo vazio oculto, erro de um módulo, imagem quebrada, faixa que expira
- [x] PLP simples e PDP simples
- [x] Favorito persistido e adicionar à sacola com aviso e badge
- [x] Offline com cache ou erro com "Tentar de novo"
- [x] Último layout válido e padrão embutido
- [x] Volta com rolagem e posição dos carrosséis
- [x] Tracking por módulo, item, hero, faixa e busca
- [x] pt-BR, BRL `R$ 199,90`, alvos de 48 dp, tema claro, retrato

## Fora desta entrega

- [ ] Faixa informativa na tela (Could; o schema já aceita)
- [ ] Destaque de coleção na tela (Could; o schema já aceita)
- [ ] Telas de Categorias, Favoritos, Sacola e Conta
- [ ] Busca, checkout, modo escuro, tablet, paisagem

## Prova

- [x] Testes de unidade e de componente
- [x] CI: lint, tipos, testes e validação do JSON
- [x] Capturas dos estados para o Tiago
- [ ] EAS Update, só se `EXPO_TOKEN` existir
- [ ] BrowserStack, só se as credenciais existirem

# Implementation Plan: Home modular

**Branch**: `cursor/home-modular-vitrine-e0c3` | **Date**: 2026-11-24 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/2-home-modular/spec.md` and UX spec from `/specs/2-home-modular/ux-spec.md`

## Summary

A home do Fashion Retail App (codinome `vitrine`) passa a ser um app Expo em TypeScript, em `apps/vitrine`. A faixa promocional, o header e o hero ficam fixos, nessa ordem. Abaixo do hero, os módulos saem de um JSON versionado em `config/home-layout`, validado no CI. O app desenha só os tipos que esta versão implementa. Se o documento não puder ser usado, entra o último layout válido; se nunca houve um, entra o padrão embutido. O catálogo é fictício e fica atrás de um adaptador.

## Technical Context

**Language/Version**: TypeScript no Expo SDK 58 (`expo@~58.0.26`), React 19.3 e React Native 0.88. SDK estável na data deste plano.

**Primary Dependencies**: Expo, Expo Router, Expo Image, Expo Network, AsyncStorage e TypeScript. Ajv valida o JSON no CI. Não há biblioteca de analytics de terceiros: os eventos ficam num registro em memória, com a mesma forma que a ux-spec fechou, para o teste ler.

**Storage**: AsyncStorage no aparelho. Guarda o último layout válido (com o relógio da config e o instante da leitura), os favoritos e o contador da sacola. O catálogo de exemplo viaja com o app.

**Testing**: Jest com `jest-expo` e React Native Testing Library. O comando do CI também roda lint, `tsc --noEmit` e `node scripts/validate-home-layout.mjs`.

**Target Platform**: Aplicativo iOS e Android via Expo, retrato. O aceite desta issue é o telefone Android. O Expo Web existe para o Tiago olhar a mesma tela no navegador. Tablet, paisagem e modo escuro ficam de fora.

**Project Type**: mobile-app (Expo)

**Performance Goals**: A spec cita, como referência e não como meta medida, o primeiro módulo abaixo de 2 segundos em 4G e menos de 1% de módulos ignorados. Este plano não inventa esses números. O cache e o TTL de 15 minutos existem para a home não depender de um release.

**Constraints**: Constituição (seção Stack) e ADR 0001. A stack é React Native com Expo (TypeScript). Este plano não reabre nativo, Flutter nem PWA. `EXPO_TOKEN` e as credenciais do BrowserStack ficam no cofre que o Tiago cadastra. Nenhum nome, catálogo ou imagem de varejista real entra no app.

**Scale/Scope**: Home, placeholder "Em breve", PLP simples e PDP simples. Tab bar com cinco abas; só Início abre fluxo. Must e Should da spec. Faixa informativa e destaque de coleção ficam no schema e fora da tela.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] Princípio I. A solução usa só comportamento público observável e material deste repositório. O catálogo e as imagens são originais (formas geométricas geradas no repositório).
- [x] Princípio II. A spec de produto e a ux-spec estão na branch principal. A issue #2 está com `ready-to-implement`, aplicado por ttiagopassos em 2026-11-24. Este plano não inventa tela fora da ux-spec.
- [x] Princípio III. Quem implementa (autor, Grok) não revisa nem verifica como juiz. Reviewer e verifier continuam no slot `judge`.
- [x] Princípio IV. A seção Verification lista testes, preview e capturas, inclusive vazio, erro, offline e imagem quebrada.
- [x] Princípio V. O corte é o Must e o Should desta issue. Could e Won't estão na seção de fora.

A constituição ainda lista como pergunta aberta onde o código mora. A spec de produto aprovada fechou isso na decisão Q9: monorepo neste repositório, app em `apps/vitrine` e layout em `config/home-layout`. Este plano segue essa decisão e não emenda a constituição.

## Verification

Como o verifier vai provar esta entrega:

- **Testes automatizados:** na raiz do app, `npm test`, `npm run lint`, `npm run typecheck`. Na raiz do repositório, `node scripts/validate-home-layout.mjs`. O workflow `.github/workflows/ci.yml` roda os quatro.
- **Preview no celular (Tiago):** link de EAS Update / Expo Go quando `EXPO_TOKEN` existir no ambiente. Sem o token, o PR diz que o link publicado ficou bloqueado. Um QR de `npx expo start` só vale enquanto a sessão estiver no ar e não substitui o link.
- **Preview web:** export estático do Expo Web (`npm run export:web` em `apps/vitrine`). A URL pública depende de hospedagem. Se não houver onde publicar, o PR diz isso e entrega as capturas.
- **Capturas esperadas:** home no topo, home rolada, carregando, offline com conteúdo, offline sem conteúdo, imagem quebrada, erro de um módulo, faixa expirada, placeholder Em breve, PLP, PLP vazia, PDP e PDP depois de adicionar à sacola.
- **Aparelho real:** o verifier usa o BrowserStack como em `factory/agents/verifier.md`, quando `BROWSERSTACK_USERNAME` e `BROWSERSTACK_ACCESS_KEY` já estiverem cadastrados. Sem as credenciais, a passagem em aparelho real não roda.
- **Evidência no PR:** comando, resultado, o que faltou de preview e as imagens.

## Project Structure

### Documentation (this feature)

```text
specs/2-home-modular/
├── spec.md
├── ux-spec.md
├── plan.md
└── tasks.md
```

### Source Code (repository root)

```text
apps/vitrine/
├── app/                         # rotas Expo Router
│   ├── index.tsx                # home
│   ├── busca.tsx                # placeholder Em breve
│   ├── plp/[kind]/[id].tsx
│   └── pdp/[productId].tsx
├── src/
│   ├── catalog/                 # adaptador e catálogo de exemplo
│   ├── domain/                  # preço, relógio, destino, visita, impressão
│   ├── layout/                  # parse tolerante, seleção, cache, padrão embutido
│   ├── home/                    # leitura do JSON e cenas de evidência
│   └── ui/                      # telas e módulos
├── assets/catalog/              # placeholders originais
└── scripts/generate-placeholders.mjs
config/home-layout/
├── schema/home-layout.schema.json
├── v1/home.json                 # layout publicado
└── fixtures/                    # válidos e inválidos do CI
scripts/validate-home-layout.mjs
.github/workflows/ci.yml
```

**Structure Decision**: React Native com Expo (TypeScript), ADR 0001. O código mora em `apps/vitrine` neste repositório, como a decisão Q9 da spec aprovada e o pedido desta entrega fecharam.

## Decisões técnicas

Estas decisões não reabrem as da spec nem as da ux-spec. Fecham só o que aquelas duas deixaram para cá.

### Identificador de destino

Formato `vitrine://product/{id}`, `vitrine://category/{id}` ou `vitrine://collection/{id}`. O id é minúsculo, com hífen. Ausente: o campo não vem, o alvo não navega e não há mensagem. Presente e fora do formato, ou com id que o catálogo de exemplo não tem: o alvo não é clicável e o app registra `home_destination_error` com `reason` `invalid_destination`.

### Ferramenta de eventos

Registro em memória (`AnalyticsLog`) no processo do app. Não há SDK de terceiro nem rede. Os nomes e as propriedades são os da ux-spec (`home_module_impression`, `home_module_click`, `home_item_impression`, `home_hero_impression`, `home_hero_click`, `home_promo_impression`, `home_promo_click`, `home_search_impression`, `home_search_click`, `home_module_omitted`, `home_config_warning`, `home_destination_error`). Uma visita dura até 30 minutos sem toque, rolagem ou foco. A posição do módulo é a ordem visível, começando em 1, depois dos filtros.

### JSON, CI e runtime

O schema (JSON Schema 2020-12) aceita os cinco tipos v1: `category_shortcuts`, `product_grid`, `editorial_banner`, `info_strip` e `collection_split`. Tipo fora dessa lista, módulo sem `module_id` ou sem `type`, e arquivo que não é JSON recusam a validação. O script exige que `config/home-layout/v1/*.json` e `fixtures/valid-*` passem, e que `fixtures/invalid-*` falhem.

O runtime é tolerante de propósito. Um tipo que esta versão não desenha (`info_strip`, `collection_split` e qualquer outro) é omitido, sem ocupar espaço, e gera `home_module_omitted` com `reason` `unknown_type`. Módulo sem id ou sem tipo é omitido e o resto segue. O documento inteiro só é descartado quando não dá para ler versão, relógio, hero ou a lista.

Faixa informativa e destaque de coleção passam no schema porque são tipos v1, e não entram na tela nem no JSON publicado. O Could fica para o próximo corte.

### URL, cache e TTL

`EXPO_PUBLIC_HOME_LAYOUT_URL`, quando existe, é a URL estática. Sem ela, a leitura online usa o JSON publicado que viaja com o binário (`config/home-layout/v1/home.json`). Trocar a URL, ou o arquivo nesse endereço, atualiza a home sem release.

Ao reabrir o app online, a home busca de novo. Pull-to-refresh também. Se a busca falha e já existe layout válido, ele permanece. Sem nenhum layout válido, entra o padrão embutido (hero com 3 slides, atalhos e carrossel, sem faixa). Offline com cache mostra o cache e o aviso. Offline sem cache mostra erro e "Tentar de novo", não o padrão embutido.

O TTL de 15 minutos não apaga o último válido. Com a home em foco e o app ainda aberto, uma leitura silenciosa dispara ao fim do TTL. Se a pessoa está numa PDP ou PLP, essa leitura não troca o layout da visita: a troca fica para reabrir ou para o pull-to-refresh. Pull-to-refresh com sucesso volta ao topo. Falha mostra "Não foi possível atualizar. A home que você está vendo continua aqui."

### Relógio da faixa

O `clock` do JSON é o instante da config. Na leitura, o app guarda esse instante e o horário do aparelho. Dentro da sessão, o contador anda com o relógio monotônico, para um ajuste do relógio do aparelho não encurtar a oferta. Entre aberturas, soma-se uma vez o tempo decorrido desde a leitura. O texto visível é `HH:MM:SS`, e as horas passam de 24. No instante final a faixa sai, sem animação e sem texto no lugar.

### Catálogo

`createExampleAdapter` é a camada. A home pede coleção ou categoria; não conhece a forma do arquivo. Peça sem preço não vira card. Coleção conhecida e vazia esconde o módulo. Origem desconhecida é erro daquele módulo, com "Tentar de novo". Preço em BRL, `R$ 199,90`, milhar com ponto. Desconto mostra o preço riscado e `−20%` com o percentual publicado.

### Card

O componente exporta o contrato `compact | full`. Só `compact` é desenhado. Favorito fica no aparelho, ligado ao `product_id`. "Adicionar à sacola" só existe na PDP: aviso por 4 segundos e +1 no badge. Acima de 99 o badge mostra `99+` e o nome acessível usa o total.

### Cenas de evidência

`extra.enableScenes` liga o parâmetro `cena` na URL, para o Tiago abrir os estados sem um backoffice. Sem o parâmetro, a home é a publicada. Valores: `carregando`, `offline-salvo`, `offline-erro`, `modulo-erro`, `imagem-quebrada`, `faixa-expirada`. Não é uma tela de produto.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
| --- | --- | --- |
| A constituição ainda diz que o lugar do código está em aberto | A spec aprovada (Q9) e o pedido desta entrega fecharam `apps/vitrine` | Esperar uma emenda da constituição deixaria a issue aprovada sem app. A emenda fica para um PR próprio, porque agente não ratifica a constituição |

## Fora deste plano

- Faixa informativa e destaque de coleção na tela.
- Busca, sacola, checkout, conta, favoritos como tela, categorias como tela.
- Backoffice, personalização, teste A/B, modo escuro, tablet, paisagem.
- Hospedagem do JSON e token do Expo. O código lê a URL quando ela existir.

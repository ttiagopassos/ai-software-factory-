# Implementation Plan: Home modular

**Branch**: `cursor/vitrine-home-modular-49f4` | **Date**: 2026-11-24 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/2-home-modular/spec.md` and UX spec from `/specs/2-home-modular/ux-spec.md`

## Summary

A home do Fashion Retail App deixa de ser uma tela fixa no binário. A faixa promocional, o header e o hero ficam fora da lista. Abaixo do hero, a ordem vem de um JSON versionado em `config/home-layout`, validado no CI. O app em `apps/vitrine` desenha os módulos que esta versão implementa, ignora o resto, e cai no último layout válido ou no padrão embutido quando o documento não serve. O catálogo de exemplo é fictício e passa por um adaptador. Este corte entrega o Must e o Should: home, PLP simples, PDP simples, favorito gravado, aviso de sacola e barra de cinco abas.

## Technical Context

**Language/Version**: TypeScript no Expo SDK 58 (`expo` 58.0.26), React Native 0.88.1 e React 19.3.0, o conjunto estável do template blank na data deste plano.

**Primary Dependencies**: Expo, React Native, TypeScript, `expo-constants`, `@react-native-async-storage/async-storage` (favoritos, contagem da sacola e cache do layout), `@react-native-community/netinfo` (offline) e `react-native-safe-area-context`. Ajv entra só no script de CI, não no app. Não há Expo Router: o corte tem quatro telas e a home precisa continuar montada para a rolagem voltar no mesmo ponto. Não há ferramenta externa de analytics.

**Storage**: AsyncStorage no aparelho. Chaves `vitrine.layout.v1`, `vitrine.favorites.v1` e `vitrine.bag.v1`. O catálogo de exemplo viaja no app.

**Testing**: Jest com `jest-expo` e Testing Library. O script `npm run validate:layout` confere o JSON publicado e o padrão embutido contra o schema.

**Target Platform**: Aplicativo iOS e Android via Expo, aceite visual deste corte no telefone em retrato. Expo Web é o preview no navegador. A interface força tema claro.

**Project Type**: mobile-app (Expo)

**Performance Goals**: A referência da spec é o primeiro módulo abaixo de 2 segundos em 4G. O layout em cache aparece sem esperar a rede. Este corte não inventa medição de campo.

**Constraints**: Constituição (seção Stack) e ADR 0001. A stack é React Native com Expo (TypeScript). Segredos (`EXPO_TOKEN`, BrowserStack) ficam no cofre. Sem eles, o PR não publica EAS Update nem sessão de aparelho real.

**Scale/Scope**: Home, placeholder "Em breve", PLP simples e PDP simples. Cinco abas, só Início navega.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] Princípio I. Catálogo fictício, ilustrações originais desenhadas com views e textos deste repositório. Nenhum catálogo, imagem ou nome de varejista.
- [x] Princípio II. `spec.md` e `ux-spec.md` estão na branch principal. A issue #2 está com `ready-to-implement`. Este plano não inventa tela fora da ux-spec. A pergunta "onde o código mora" foi fechada na decisão Q9 da spec de produto: monorepo, `apps/vitrine` e `config/home-layout`. A constituição ainda descreve essa pergunta como aberta; só o product owner ratifica emenda. Este plano não enfraquece o princípio: segue a spec já aprovada.
- [x] Princípio III. O implementer é o autor. Reviewer e verifier são outros papéis e outro provedor. Este PR não se julga.
- [x] Princípio IV. Testes automatizados e a lista de capturas estão na seção Verification. O link de EAS Update depende de `EXPO_TOKEN`, que não está no ambiente desta execução.
- [x] Princípio V. O corte é o Must e o Should. Faixa informativa, destaque de coleção, busca de verdade, sacola completa, checkout, conta, modo escuro, tablet e paisagem ficam de fora.

## Verification

Como o verifier vai provar esta entrega:

- **Testes automatizados:** em `apps/vitrine`, `npm ci`, `npm run lint`, `npm run typecheck`, `npm test` e `npm run validate:layout`. O workflow `.github/workflows/vitrine.yml` roda os mesmos comandos.
- **Preview no celular (Tiago):** link de EAS Update / Expo Go quando `EXPO_TOKEN` existir. Nesta execução o token não está no ambiente, então o link publicado não foi gerado. O QR de `npx expo start` não foi deixado no ar.
- **Preview web:** `npm run export:web` gera `apps/vitrine/dist`. A URL pública só entra no PR se a hospedagem estiver disponível. As capturas cobrem o que o navegador mostra.
- **Capturas esperadas:** home no topo, home rolada com header oculto, carregando, offline com conteúdo, erro sem conteúdo, imagem quebrada, módulo com falha, faixa expirada, padrão embutido, PLP, PLP vazia, PDP e placeholder Em breve.
- **Aparelho real:** o verifier usa o BrowserStack quando `BROWSERSTACK_USERNAME` e `BROWSERSTACK_ACCESS_KEY` existirem. Nesta execução as credenciais não estão no ambiente.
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
config/home-layout/
├── schema.json
├── home-layout.json
└── README.md
apps/vitrine/
├── App.tsx
├── src/
│   ├── shell/          # estado, navegação e leitura do layout
│   ├── catalog/        # adaptador e catálogo de exemplo
│   ├── components/
│   ├── domain/
│   ├── layout/         # parse, cache, padrão embutido
│   └── tracking/
├── scripts/validate-home-layout.mjs
└── package.json
```

**Structure Decision**: React Native com Expo (TypeScript), ADR 0001. O código mora em `apps/vitrine` neste repositório, como a decisão Q9 da spec de produto já fechou.

## Design

### Documento de layout

`config/home-layout/schema.json` é JSON Schema draft 2020-12. O CI recusa documento que não é o objeto esperado, módulo sem `module_id`, módulo sem `type` e tipo fora de `info_strip`, `category_shortcuts`, `collection_split`, `product_grid` e `editorial_banner`. `layout` da vitrine continua string: valor ilegível não quebra o schema e o app cai para grade com `home_config_warning`.

O arquivo publicado é `config/home-layout/home-layout.json`. A URL estática é `https://raw.githubusercontent.com/ttiagopassos/ai-software-factory-/main/config/home-layout/home-layout.json`, em `app.json` (`extra.homeLayoutUrl`). O documento traz `schema_version`, `layout_version` e `clock.now`. O contador e a vigência usam esse relógio mais o tempo decorrido desde a leitura, não a data solta do aparelho.

### Leitura e cache

TTL de 15 minutos. Ao abrir o app com rede, busca de novo. Pull-to-refresh também busca. Se a busca falha e já existe layout na tela, a tela fica e aparece "Não foi possível atualizar. A home que você está vendo continua aqui." Se a busca falha na abertura, vale o cache. Sem cache, vale a cópia do JSON que viaja no binário. Se essa cópia também não parseia, entra o padrão embutido em `src/layout/embedded-default.json`: hero com 3 slides, atalhos e carrossel, sem faixa. Offline sem cache e sem cópia utilizável mostra "Sem conexão", "Não foi possível abrir a home." e "Tentar de novo". Offline com conteúdo mostra o aviso "Sem conexão. Mostrando a última versão salva no aparelho."

Um layout novo não troca a tela no meio da navegação. O sucesso do pull-to-refresh troca e volta ao topo. A home fica montada por baixo da PLP e da PDP, então a rolagem vertical e a posição dos carrosséis sobrevivem à volta.

### O que esta versão desenha

Tipos desenhados: `category_shortcuts`, `product_grid`, `editorial_banner`, mais a faixa, o header e o hero. `info_strip` e `collection_split` passam no schema e o runtime omite com `home_module_omitted` e `reason: unknown_type`, porque são Could e ficam para o próximo corte. Tipo fora do catálogo v1 nem chega ao app pelo CI; se chegar, o mesmo evento omite o módulo.

Filtros antes da posição visível: `visible: false`, `min_app_version` maior que `1.0.0`, e janela `starts_at` / `ends_at` contra o relógio da config. A posição do tracking começa em 1.

Vitrine: grade de no máximo 6, carrossel de no máximo 10, um item em carrossel vira card único. Card compacto com imagem, nome, preço `R$ 199,90` e favorito. Sem "Adicionar à sacola" no card. Desconto mostra preço riscado e `−20%`. "Ver tudo" e o card final do carrossel só aparecem com destino. Peek de 20%. "Anterior" e "Próximo" quando a linha não cabe. Sem pontos nem setas nesses carrosséis.

Hero: avança a cada 5 segundos, pausa por 8 segundos em toque, arrasto ou foco, e não avança com leitor de tela ou redução de movimento. Pontos de 48 dp. Zero slides escondem a área. Um slide não tem pontos nem avanço.

Header: "Fashion Retail App" e Busca. Some ao descer mais de 8 dp depois de grudar no topo e volta ao subir, cobrindo o conteúdo. Busca abre o placeholder "Em breve".

Destino de produto abre a PDP. Categoria, coleção, banner, slide, faixa e "Ver tudo" abrem a PLP. Destino ausente não navega. Destino inválido não é clicável e gera `home_destination_error`.

### Catálogo

`createSampleCatalog` é o adaptador. Produto sem preço não vira card. Coleções e categorias fictícias: Linho de verão, Noite clara, Oficina, Sem peças, Camisas, Calças, Vestidos, Casacos. A ilustração é uma composição original por chave. Chave desconhecida vira o retângulo `#E6E6E6`.

### Favorito, sacola e abas

Favorito grava o `product_id` no aparelho. "Adicionar à sacola" na PDP soma 1, mostra "Adicionado à sacola" por 4 segundos e atualiza a aba. Acima de 99 a aba mostra `99+`. As abas são Início, Categorias, Favoritos, Sacola e Conta. As quatro últimas mostram "Em breve" na tela atual.

### Tracking

`Tracker` guarda os eventos na memória do processo. Uma visita nova começa depois de 30 minutos sem toque, rolagem ou foco. Impressão de módulo e de item usa dedupe por visita. Os nomes e as propriedades são os da ux-spec: `home_module_impression`, `home_module_click`, `home_item_impression`, `home_hero_impression`, `home_hero_click`, `home_promo_impression`, `home_promo_click`, `home_search_impression`, `home_search_click`, `home_module_omitted`, `home_config_warning`, `home_destination_error`.

### Acessibilidade e preview de estados

Alvos de 48 dp, contraste do texto `#1C1C1C` sobre `#FFFFFF` e sobre `#F3EFE4`, desconto `#8E1B2C`, foco com borda de 2 dp. pt-BR. No navegador, `?cena=` abre um estado para captura, sem botão na interface: `carregando`, `offline`, `erro`, `imagem`, `plp`, `plp-vazia`, `pdp`, `busca`, `expirada`, `modulo-erro`, `rolada`, `padrao`.

## Complexity Tracking

Nenhuma violação justificada. A navegação própria no lugar do Expo Router é uma escolha dentro da stack já decidida, para manter a home montada.

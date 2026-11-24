# ADR 0001: React Native com Expo para o Fashion Retail App

- **Status:** aceito
- **Data:** 2026-11-24
- **Decisor:** Tiago (product owner)
- **Codinome do produto:** `vitrine`

## Contexto

O primeiro produto da fábrica é o Fashion Retail App, um aplicativo móvel de e-commerce de moda. O Tiago é quem aprova a entrega e não escreve código. Ele precisa ver cada mudança como a pessoa que abre o app no celular, sem esperar publicação na loja e sem montar um ambiente de desenvolvimento.

A constituição, até esta decisão, deixava a stack para a spec técnica. Sem uma escolha fechada, cada plano poderia propor uma ferramenta diferente e o preview deixaria de ser o mesmo gesto para o product owner.

Este registro não cria o app. Não há projeto, pasta de código nem dependência instalada por causa dele.

## Decisão

O Fashion Retail App usa **React Native com Expo**, na linguagem **TypeScript**.

Toda spec técnica (`plan.md`) parte dessa stack. iOS e Android saem do mesmo projeto. O preview para o Tiago é o Expo Go: um QR code ou um link de EAS Update que ele abre no celular. Quando a tela também funcionar no navegador, o mesmo projeto entrega um preview web do Expo.

## Alternativas consideradas

### Apps nativos separados

Um app em Swift para iPhone e outro em Kotlin para Android. Cada plataforma ficaria no idioma e nas ferramentas dela. A mesma mudança pediria dois previews e dois conjuntos de evidência. A fábrica repetiria tela e teste, e o Tiago precisaria olhar dois lugares para aceitar uma entrega.

### Flutter

Um código só, com preview em aparelho e boa fluidez de interface. O preview do dia a dia seria o de outra ferramenta, e o gesto de abrir um QR code no Expo Go deixaria de ser o padrão. A spec técnica passaria a usar Dart.

### PWA

Um site instalável, aberto no navegador do celular. Mostrar uma mudança seria só enviar um link. A superfície prevista do produto é um aplicativo, e o que o celular faz além do navegador (gesto de app, câmera, publicação nas lojas) ficaria pela metade. O preview web do Expo cobre a parte de “ver no navegador” sem trocar o produto por um site.

## Consequências

- A spec técnica assume Expo e TypeScript. A escolha entre nativo, Flutter, PWA e Expo fica encerrada neste ADR.
- Cada pull request de implementação traz evidência visual para o Tiago: preview do Expo no celular (QR code ou link de EAS Update / Expo Go), preview web do Expo quando a tela existir no navegador, e capturas. O detalhe está em `factory/agents/implementer.md` e `factory/agents/verifier.md`.
- Publicar o link que continua válido depois que o agente termina pede o segredo `EXPO_TOKEN`. Quem cadastra é o Tiago, no cofre do ambiente. Este repositório não guarda o valor.
- Conferir a mesma versão em aparelho físico é trabalho do verifier, com o BrowserStack. As credenciais também são pré-requisito cadastrado pelo Tiago.
- Módulo nativo que o Expo Go não executa pede um development build (EAS Build) na spec técnica daquela entrega. Até lá, o preview padrão continua sendo o Expo Go.
- A primeira versão ser só app ou também um site continua em aberto. O preview web é um canal para o Tiago olhar a tela, não uma decisão de produto.
- Onde o código mora continua em aberto. A recomendação é um monorepo neste repositório, com o app em `apps/vitrine`. Outro repositório é resposta válida. Enquanto ninguém responder, a fábrica não cria essa pasta.

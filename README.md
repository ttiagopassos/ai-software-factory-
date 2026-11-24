# Fábrica de software

Este repositório é a **fábrica**, não o produto. A fábrica é o processo, escrito em arquivos versionados, que leva uma ideia até software em produção. Agentes de IA executam as etapas. Uma pessoa aprova a especificação antes do código e aprova a entrega no fim.

O primeiro produto previsto é um aplicativo móvel de e-commerce de moda. O nome genérico é **Fashion Retail App**. O codinome é `vitrine`. O corte previsto cobre catálogo, página de produto, sacola, checkout e conta. A stack está decidida: **React Native com Expo (TypeScript)**, registrada no [ADR 0001](docs/adr/0001-stack-react-native-expo.md). O app não começa neste passo. Aqui está o esqueleto da fábrica e essa decisão.

**Pergunta em aberto:** o código do app fica neste repositório ou em outro? A recomendação é um monorepo neste repositório, na pasta `apps/vitrine`. Outro repositório também é uma resposta válida. Enquanto essa pergunta estiver sem resposta, a fábrica não cria a pasta.

A definição segue duas referências públicas, sem copiar o código delas:

- o modelo de *cloud software factory* descrito por Zach Lloyd (Warp): a issue entra, agentes avançam o trabalho, uma pessoa aprova nos portões
- o desenvolvimento guiado por spec do [GitHub Spec Kit](https://github.com/github/spec-kit): a constituição e as specs ficam em arquivos, e o código implementa a spec

Os textos deste repositório estão em português. Nomes de arquivos, rótulos, papéis e chaves de configuração ficam em inglês.

## A esteira

Cada ideia percorre esta ordem:

1. **Triagem.** Alguém entende o pedido, vê se falta decisão e encaminha.
2. **Spec de produto.** Um agente escreve o comportamento visível.
3. **Crítica da spec.** Outro agente, em uma sessão nova e sem o histórico do chat, aponta decisões em aberto. Ele não aprova.
4. **Aprovação da spec.** Você lê a spec de produto e autoriza o desenho da experiência.
5. **UX.** Um agente desenha fluxos, telas, estados e microcopy. Um designer humano e um link de Figma podem entrar aqui. Dá para seguir sem os dois.
6. **Revisão da UX.** Outro provedor lê a ux-spec numa sessão nova. Não aprova.
7. **Aceite da UX.** Você aplica o rótulo que libera a spec técnica e o código. Se houver designer, o handoff está aprovado ou dispensado.
8. **Spec técnica e implementação.** Um agente descreve como construir e outro altera o código, num pull request (um pedido para incorporar a alteração).
9. **Revisão de código.** Um agente de outro provedor revisa o diff contra a spec e a ux-spec. Nenhum modelo avalia o próprio trabalho.
10. **Verificação.** Testes e, quando houver tela, evidência visual para o Tiago: preview do Expo no celular (QR code ou link de EAS Update / Expo Go), preview web do Expo quando a tela existir no navegador, e capturas. O verifier pode repetir o fluxo em aparelho real no BrowserStack.
11. **Deploy.** A alteração aprovada vai para um ambiente de verdade. Neste esqueleto o deploy ainda é manual.
12. **Monitoramento.** O que acontece depois do deploy volta como issue nova para a triagem.

Você entra em três portões, no mínimo: aprovar a spec de produto, aceitar a UX e aceitar o pull request de código. O resto é trabalho de agente, até o deploy. Dois rótulos só você aplica: `ready-for-ux`, depois de aceitar a spec de produto, e `ready-to-implement`, depois de aceitar a UX. Esse segundo é o que libera o código. O rótulo `done` entra sozinho quando você faz o merge do PR de código.

```text
triage → ready-for-spec → spec-pr → ready-for-ux → ux-pr → ready-to-implement → implementation-pr → review → done
```

`needs-info` não é uma etapa. É uma pausa: falta uma decisão sua. O rótulo da etapa continua no lugar. Quando você responde, remova `needs-info`.

Deploy e monitoramento acontecem depois de `done`. Se o monitoramento achar um problema, ele abre uma issue nova em `triage`.

## Papéis

| Papel | Quem | Faz | Não faz |
| --- | --- | --- | --- |
| Product owner | Você | Decide o produto, responde `needs-info`, aprova a spec, aceita a UX, aceita o merge | Não precisa escrever código nem desenhar no Figma |
| Triagem | Agente | Classifica a issue e pede o próximo rótulo no comentário | Não escreve spec nem código nem edita rótulo |
| Spec writer | Agente | Escreve a spec de produto e, depois da UX, a spec técnica | Não autoriza a UX nem a implementação |
| Spec critic | Agente juiz | Lê só a spec de produto e lista decisões em aberto | Não usa o chat de quem escreveu a spec e não aprova |
| UX | Agente | Desenha a experiência e deixa o handoff do designer | Não escolhe decisão de produto em aberto e não implementa |
| Designer | Pessoa, opcional | Revisa o desenho e pode colar um link de Figma | Não substitui o seu aceite da UX |
| Implementer | Agente | Implementa a spec aprovada e abre o PR de código | Não aumenta o escopo e não faz merge |
| Reviewer | Agente juiz | Revisa o código contra a spec, a ux-spec e a constituição | Não revisa código que ele mesmo escreveu |
| Verifier | Agente juiz | Roda testes, confere o preview do Expo e pode usar o BrowserStack em aparelho real; cola a evidência no PR | Não declara pronto sem evidência |
| Monitor | Agente | Observa o que já está no ar e abre issue se algo quebrou | Não corrige produção por conta própria |

A definição de cada agente está em [`factory/agents/`](factory/agents/). O modelo sugerido de cada um está em [`factory/config.yaml`](factory/config.yaml). Grok (xAI) é o autor padrão. O agente de UX usa Grok 4.7. O juiz padrão é o Gemini 3.1 Pro (Google), na crítica da spec, na revisão da UX, na revisão de código e na verificação. O Claude (Anthropic) é um segundo juiz, só em pull request de código grande ou arriscado. Os ids são configuráveis: troque o arquivo, não espalhe o nome do modelo pelos outros textos.

Regra fixa: o provedor que escreveu um artefato não é o provedor que julga esse artefato. Gemini e Claude são os dois de fora da xAI.

## Como o trabalho entra

O trabalho entra como **issue** no GitHub, com um rótulo.

1. Os rótulos se mantêm sozinhos (seção abaixo). Não precisa rodar comando.
2. Abra uma issue pelo modelo **Nova ideia** em `.github/ISSUE_TEMPLATE/`. O modelo já pede o rótulo `triage`.
3. Os agentes não trocam rótulo. Quem abre pull request escreve `Refs #N` no corpo (no PR de código pode ser `Closes #N`). O workflow troca a etapa. Você aplica `ready-for-ux` depois da spec de produto, e `ready-to-implement` só depois de aceitar a UX.
4. Relatos do que já está no ar usam o modelo **Feedback de monitoramento** e também começam em `triage`.

Rascunhos que ainda não são issues ficam em [`docs/backlog/`](docs/backlog/).

Os agentes deste esqueleto **não disparam sozinhos**. Os arquivos dizem o que cada um deve fazer. Ligar isso a um runtime (Cursor, Warp Oz ou outro) é um passo seguinte, depois da sua revisão. Nenhuma chave de API entra neste repositório.

## Rótulos

| Rótulo | Significado | Quem aplica |
| --- | --- | --- |
| `triage` | Ideia nova, esperando classificação | Quem abre a issue. O modelo já pede |
| `ready-for-spec` | Dá para especificar | Workflow, quando a triagem pede no comentário |
| `spec-pr` | Spec de produto em pull request | Workflow, quando abre o PR da spec |
| `ready-for-ux` | Você aprovou a spec de produto | Você |
| `ux-pr` | Desenho da experiência em pull request | Workflow, se a issue já está em `ready-for-ux` |
| `ready-to-implement` | Você aceitou a UX | Você |
| `implementation-pr` | Código em pull request | Workflow, se a issue já está em `ready-to-implement` |
| `review` | Revisão e verificação em andamento | Workflow, quando a revisão de código é publicada |
| `done` | Pull request de código aceito | Workflow, quando você faz o merge |
| `needs-info` | Pausa até uma resposta humana | Workflow, quando um comentário pede, ou você |
| `high-risk` | PR de código grande ou arriscado. Chama o segundo juiz | Workflow, no PR de código |

Uma issue tem um rótulo de etapa por vez. Ao colocar o rótulo novo, o workflow tira o da etapa anterior. `needs-info` e `high-risk` podem existir junto com a etapa. `high-risk` também vai no pull request de código.

Os rótulos e as trocas de etapa são automáticos. Você não roda script para isso.

Quando `scripts/create-labels.sh` ou o workflow de rótulos muda na branch principal, o GitHub cria ou atualiza a lista sozinho. A Action **Create factory labels** também aceita *Run workflow*, se um dia precisar. Ela usa o token do próprio GitHub. Não cadastre segredo para isso.

O que liga a issue ao pull request é uma linha no corpo: `Refs #N`. No PR de código que conclui a issue, pode ser `Closes #N`. Sem essa linha, o rótulo não muda.

| O que aconteceu | O que a issue faz |
| --- | --- |
| Abre um PR que só mexe em `specs/<número>-<slug>/spec.md` | Vai para `spec-pr` |
| Esse PR entra na branch principal | Continua. Você aplica `ready-for-ux` |
| Abre um PR com `ux-spec.md` ou um doc de UX, e você já aplicou `ready-for-ux` | Vai para `ux-pr` |
| Esse PR entra na branch principal | Continua. Você aplica `ready-to-implement` depois de aceitar a UX |
| Abre um PR em `apps/`, e você já aplicou `ready-to-implement` | Vai para `implementation-pr` |
| A revisão de código é publicada | Vai para `review` |
| Esse PR entra na branch principal | Vai para `done` |
| O PR de código tem 400 linhas ou mais (sem contar lockfile), ou mexe em login, pagamento, checkout, conta ou dado pessoal | Ganha também `high-risk` |

O passo humano que libera o código é aplicar `ready-to-implement`, depois de aceitar a UX. A constituição também pede que você aplique `ready-for-ux` depois de aceitar a spec de produto. O workflow avisa na issue e não aplica esses dois no seu lugar.

Para ver os comandos de rótulo sem chamar o GitHub:

```bash
DRY_RUN=1 bash scripts/create-labels.sh
```

## Como medir

Quatro números, definidos em [`docs/metrics.md`](docs/metrics.md):

- **Custo por PR.** Quanto os modelos gastaram naquela entrega, com o custo do juiz padrão e o do segundo juiz em colunas separadas.
- **Interações humanas por PR.** Quantas vezes uma pessoa precisou agir.
- **Cycle time.** Tempo desde a abertura da issue até o merge.
- **Taxa de revert.** Parte dos merges que precisou ser desfeita.

A meta não é um painel automático. É um registro simples o bastante para você preencher e comparar uma entrega com a próxima.

## Mapa do repositório

| Caminho | Para que serve |
| --- | --- |
| `factory/config.yaml` | Esteira, papéis, modelos e portões humanos |
| `factory/agents/` | O que cada agente faz |
| `.cursor/skills/` | Atalhos para o Cursor ler o agente certo |
| `.specify/memory/constitution.md` | Princípios do produto e da qualidade |
| `.specify/templates/` | Modelos da spec de produto, da UX e da spec técnica |
| `specs/` | Specs de cada entrega, quando existirem |
| `.github/ISSUE_TEMPLATE/` | Modelos de issue |
| `scripts/create-labels.sh` | Cria ou atualiza os rótulos. O workflow roda isso sozinho |
| `.github/workflows/factory-transitions.yml` | Troca o rótulo da issue a partir do pull request |
| `.github/workflows/create-labels.yml` | Mantém a lista de rótulos quando o script muda na branch principal |
| `docs/metrics.md` | Planilha das métricas |
| `docs/adr/` | Decisões de arquitetura. A 0001 fixa Expo para o `vitrine` |
| `docs/backlog/` | Rascunhos de issue, ainda não abertos |

A spec de produto vira `specs/<numero>-<slug>/spec.md`. A experiência vira `ux-spec.md` na mesma pasta. A spec técnica vira `plan.md`. `spec.md` e `plan.md` são os nomes do Spec Kit. No dia a dia, chame-os de spec de produto, ux-spec e spec técnica.

## Como o Tiago vê a mudança no celular

O Tiago é o product owner. Ele não escreve código. Quando existir um pull request de implementação, o corpo desse PR traz três coisas: um jeito de abrir o app no celular, um link de navegador quando a tela também funcionar na web, e imagens das telas.

No celular, o caminho que continua valendo depois que o agente termina é um link de atualização do Expo (EAS Update), também mostrado como QR code. O Tiago instala o aplicativo gratuito **Expo Go** uma vez, pela loja do próprio celular. Antes de escanear, ele abre o Expo Go e entra na conta **ttiagopassos**, a dona do projeto. Sem esse login, um celular de verdade recusa o download e mostra a tela azul com "Failed to download remote update". Com o login feito, ele aponta a câmera para o QR code do PR. O Expo Go abre o Fashion Retail App naquela versão.

Se a mudança também aparecer no navegador, o PR traz um segundo link, o preview web do Expo. Esse link abre no navegador do celular ou do computador. As capturas no PR servem para olhar a tela antes de instalar o Expo Go.

Um QR code de sessão ao vivo (`npx expo start`) só funciona enquanto o agente deixou essa sessão ligada. Por isso o padrão do PR é o link publicado. Publicar esse link pede o segredo `EXPO_TOKEN`, que o Tiago cadastra. Sem esse cadastro, o PR avisa e o link ainda não existe.

Quando o pull request mexe em `apps/vitrine`, o workflow **Preview da vitrine** publica esse QR sozinho e comenta no PR. Ninguém precisa disparar na mão. Se o segredo não estiver disponível (por exemplo, num pull request que veio de um fork), o mesmo comentário avisa e o preview não sai.

## Pré-requisitos que o Tiago cadastra

Estes nomes são o que o ambiente precisa. O valor fica fora do git, fora da spec e fora do pull request. Este repositório não cria nenhum deles.

| Nome | Para que serve | Onde cadastrar |
| --- | --- | --- |
| `EXPO_TOKEN` | O workflow Preview da vitrine publica o preview (EAS Update) e comenta no PR o link e o QR code que abrem no Expo Go | Criar o token em [expo.dev/settings/access-tokens](https://expo.dev/settings/access-tokens). Guardar como segredo de Actions do repositório, com esse nome |
| `BROWSERSTACK_USERNAME` | O verifier abre a versão em aparelho físico | Conexão BrowserStack do Cursor, ou o mesmo cofre de segredos. O usuário da conta está em [browserstack.com](https://www.browserstack.com/) |
| `BROWSERSTACK_ACCESS_KEY` | A chave que acompanha o usuário acima | O mesmo lugar. A chave aparece nas configurações da conta BrowserStack |

O verifier, com essas credenciais, usa o BrowserStack assim: o link web do preview abre numa sessão de celular real; um arquivo `.apk` ou `.ipa`, quando a entrega tiver build instalável, abre nas ferramentas de app do BrowserStack para captura e teste. O passo a passo está em [`factory/agents/verifier.md`](factory/agents/verifier.md).

## O que revisar

Antes de abrir a primeira issue de verdade, vale editar:

1. Os espaços em branco da [constituição](.specify/memory/constitution.md). A stack (Expo) já está na seção Stack e no [ADR 0001](docs/adr/0001-stack-react-native-expo.md). Falta responder onde o código mora: `apps/vitrine` neste repositório, como recomendado, ou outro repositório.
2. Os ids de modelo em [`factory/config.yaml`](factory/config.yaml). O juiz padrão é o Gemini 3.1 Pro. O segundo juiz é o Claude, no critério de 400 linhas, auth, pagamento, dados ou rótulo `high-risk`.
3. Os nomes dos rótulos, se quiser outro vocabulário. Se mudar aqui, mude também o script e os agentes.
4. O rascunho em [`docs/backlog/001-vitrine-discovery-product-spec.md`](docs/backlog/001-vitrine-discovery-product-spec.md), e só então cole o texto numa issue. O [ux-spec de exemplo](docs/backlog/001-vitrine-ux-spec.md) mostra a etapa seguinte. Ele não está aprovado e não autoriza código.
5. Se o designer humano é obrigatório ou continua opcional. Hoje o agente desenha sozinho, e Figma entra se alguém colar o link.
6. Se deploy e monitoramento continuam manuais neste momento. Hoje eles estão descritos, sem automação.

## Referências

- [Set up your software factory](https://docs.warp.dev/guides/agent-workflows/set-up-a-software-factory/) (Warp)
- [cloud-factory-demo](https://github.com/warpdotdev-demos/cloud-factory-demo) (exemplo público de fábrica)
- [GitHub Spec Kit](https://github.com/github/spec-kit)

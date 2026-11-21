# Fábrica de software

Este repositório é a **fábrica**, não o produto. A fábrica é o processo, escrito em arquivos versionados, que leva uma ideia até software em produção. Agentes de IA executam as etapas. Uma pessoa aprova a especificação antes do código e aprova a entrega no fim.

O primeiro produto previsto é um aplicativo móvel de e-commerce de moda. O nome genérico é **Fashion Retail App**. O codinome é `vitrine`. O corte previsto cobre catálogo, página de produto, sacola, checkout e conta. O app não começa neste passo. Aqui está só o esqueleto da fábrica.

A definição segue duas referências públicas, sem copiar o código delas:

- o modelo de *cloud software factory* descrito por Zach Lloyd (Warp): a issue entra, agentes avançam o trabalho, uma pessoa aprova nos portões
- o desenvolvimento guiado por spec do [GitHub Spec Kit](https://github.com/github/spec-kit): a constituição e as specs ficam em arquivos, e o código implementa a spec

Os textos deste repositório estão em português. Nomes de arquivos, rótulos, papéis e chaves de configuração ficam em inglês.

## A esteira

Cada ideia percorre esta ordem:

1. **Triagem.** Alguém entende o pedido, vê se falta decisão e encaminha.
2. **Spec.** Um agente escreve a spec de produto e a spec técnica.
3. **Crítica da spec.** Outro agente, em uma sessão nova e sem o histórico do chat, aponta decisões em aberto. Ele não aprova.
4. **Aprovação humana.** Você lê a spec e só então autoriza a implementação.
5. **Implementação.** Um agente altera o código e abre um pull request (um pedido para incorporar a alteração).
6. **Revisão de código.** Um agente de outro provedor revisa o diff contra a spec. Nenhum modelo avalia o próprio trabalho.
7. **Verificação.** Testes e, quando houver tela, checagem no navegador ou no app, com evidência (resultado dos testes e capturas).
8. **Deploy.** A alteração aprovada vai para um ambiente de verdade. Neste esqueleto o deploy ainda é manual.
9. **Monitoramento.** O que acontece depois do deploy volta como issue nova para a triagem.

Você entra em dois portões, no mínimo: aprovar a spec e aceitar o pull request. O resto é trabalho de agente, até o deploy.

```text
triage → ready-for-spec → spec-pr → ready-to-implement → implementation-pr → review → done
```

`needs-info` não é uma etapa. É uma pausa: falta uma decisão sua. O rótulo da etapa continua no lugar. Quando você responde, remova `needs-info`.

Deploy e monitoramento acontecem depois de `done`. Se o monitoramento achar um problema, ele abre uma issue nova em `triage`.

## Papéis

| Papel | Quem | Faz | Não faz |
| --- | --- | --- | --- |
| Product owner | Você | Decide o produto, responde `needs-info`, aprova a spec, aceita o merge | Não precisa escrever código |
| Triagem | Agente | Classifica a issue e aplica o próximo rótulo | Não escreve spec nem código |
| Spec writer | Agente | Escreve spec de produto e spec técnica e abre o PR da spec | Não autoriza a implementação |
| Spec critic | Agente juiz | Lê só os arquivos da spec e lista decisões em aberto | Não usa o chat de quem escreveu a spec e não aprova |
| Implementer | Agente | Implementa a spec aprovada e abre o PR de código | Não aumenta o escopo e não faz merge |
| Reviewer | Agente juiz | Revisa o código contra a spec e a constituição | Não revisa código que ele mesmo escreveu |
| Verifier | Agente juiz | Roda testes e checagens visíveis; cola a evidência no PR | Não declara pronto sem evidência |
| Monitor | Agente | Observa o que já está no ar e abre issue se algo quebrou | Não corrige produção por conta própria |

A definição de cada agente está em [`factory/agents/`](factory/agents/). O modelo sugerido de cada um está em [`factory/config.yaml`](factory/config.yaml). Grok (xAI) é o autor padrão. O juiz sugerido é um modelo de outro provedor (a sugestão inicial é Anthropic). Os ids são configuráveis: troque o arquivo, não espalhe o nome do modelo pelos outros textos.

Regra fixa: o provedor que escreveu um artefato não é o provedor que julga esse artefato.

## Como o trabalho entra

O trabalho entra como **issue** no GitHub, com um rótulo.

1. Crie os rótulos uma vez (seção abaixo).
2. Abra uma issue pelo modelo **Nova ideia** em `.github/ISSUE_TEMPLATE/`. O modelo já pede o rótulo `triage`.
3. Os agentes seguem o rótulo. Você muda o rótulo para `ready-to-implement` só depois de concordar com a spec.
4. Relatos do que já está no ar usam o modelo **Feedback de monitoramento** e também começam em `triage`.

Rascunhos que ainda não são issues ficam em [`docs/backlog/`](docs/backlog/).

Os agentes deste esqueleto **não disparam sozinhos**. Os arquivos dizem o que cada um deve fazer. Ligar isso a um runtime (Cursor, Warp Oz ou outro) é um passo seguinte, depois da sua revisão. Nenhuma chave de API entra neste repositório.

## Rótulos

| Rótulo | Significado | Quem aplica |
| --- | --- | --- |
| `triage` | Ideia nova, esperando classificação | Quem abre a issue |
| `ready-for-spec` | Dá para especificar | Triagem |
| `spec-pr` | Spec em pull request | Spec writer |
| `ready-to-implement` | Você aprovou a spec | Você |
| `implementation-pr` | Código em pull request | Implementer |
| `review` | Revisão e verificação em andamento | Reviewer |
| `done` | Pull request aceito | Você, ao fazer o merge |
| `needs-info` | Pausa até uma resposta humana | Triagem, spec critic ou você |

Uma issue tem um rótulo de etapa por vez. `needs-info` pode existir junto com a etapa.

Para criar ou atualizar os rótulos no GitHub:

```bash
bash scripts/create-labels.sh
```

O comando pede o [GitHub CLI](https://cli.github.com/) (`gh`) autenticado. Para ver o que ele faria, sem chamar o GitHub:

```bash
DRY_RUN=1 bash scripts/create-labels.sh
```

Dá para fazer o mesmo pela Action **Create factory labels**: na aba Actions, escolha o workflow e rode com *Run workflow*. Ela usa o token automático do GitHub. Não cadastre segredo para isso.

## Como medir

Quatro números, definidos em [`docs/metrics.md`](docs/metrics.md):

- **Custo por PR.** Quanto os modelos gastaram naquela entrega.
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
| `.specify/templates/` | Modelos da spec de produto e da spec técnica |
| `specs/` | Specs de cada entrega, quando existirem |
| `.github/ISSUE_TEMPLATE/` | Modelos de issue |
| `scripts/create-labels.sh` | Cria os rótulos |
| `docs/metrics.md` | Planilha das métricas |
| `docs/backlog/` | Rascunhos de issue, ainda não abertos |

A spec de produto vira `specs/<numero>-<slug>/spec.md`. A spec técnica vira `plan.md` na mesma pasta. Esses nomes são os do Spec Kit. No dia a dia, chame-os de spec de produto e spec técnica.

## O que revisar

Antes de abrir a primeira issue de verdade, vale editar:

1. Os princípios e os espaços em branco da [constituição](.specify/memory/constitution.md).
2. O provedor juiz em [`factory/config.yaml`](factory/config.yaml). A sugestão é um modelo que não seja da xAI.
3. Os nomes dos rótulos, se quiser outro vocabulário. Se mudar aqui, mude também o script e os agentes.
4. O rascunho em [`docs/backlog/001-vitrine-discovery-product-spec.md`](docs/backlog/001-vitrine-discovery-product-spec.md), e só então cole o texto numa issue.
5. Se deploy e monitoramento continuam manuais neste momento. Hoje eles estão descritos, sem automação.

## Referências

- [Set up your software factory](https://docs.warp.dev/guides/agent-workflows/set-up-a-software-factory/) (Warp)
- [cloud-factory-demo](https://github.com/warpdotdev-demos/cloud-factory-demo) (exemplo público de fábrica)
- [GitHub Spec Kit](https://github.com/github/spec-kit)

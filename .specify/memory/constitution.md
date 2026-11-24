# Constituição da fábrica

Rascunho para você editar. Enquanto a data de ratificação abaixo não for uma escolha sua, trate este texto como proposta, não como lei fechada.

Os títulos `Core Principles` e `Governance` ficam em inglês para o Spec Kit reconhecer o arquivo. O restante está em português.

Nesta fábrica, **DEVE** significa obrigatório e **NÃO DEVE** significa proibido.

## Core Principles

### I. Public sources only

O produto e a fábrica DEVEM ser construídos a partir de comportamento observável publicamente em apps de varejo de moda e de material que este repositório já versiona.

Código, dados, imagens e documentos internos de terceiros NÃO DEVEM entrar na spec, no código, nos testes nem na evidência. Imagem de produto, quando existir, DEVE ser original, licenciada para este uso, ou um placeholder.

### II. Human approves the spec

Nenhum agente DEVE implementar sem a spec de produto, a ux-spec e a spec técnica, e sem uma pessoa ter aplicado o rótulo `ready-to-implement`.

`ready-for-ux` DEVE ser aplicado por uma pessoa, e só autoriza o desenho. `ready-to-implement` DEVE ser aplicado por uma pessoa, e só depois da ux-spec revista por outro provedor. O link de Figma e a aprovação de um designer humano são opcionais. Sem designer, a pessoa product owner DEVE registrar `dispensado` no handoff da ux-spec antes desse rótulo.

Quem escreveu a spec de produto ou a ux-spec NÃO DEVE aplicar `ready-for-ux` nem `ready-to-implement`.

### III. No model grades its own work

O provedor que escreveu um artefato NÃO DEVE ser o provedor que julga esse artefato. Spec critic, a revisão da ux-spec, reviewer e verifier DEVEM usar o slot `judge` de `factory/config.yaml`. O reviewer DEVE chamar o slot `second_judge` só quando o critério desse arquivo for verdadeiro, em pull request de implementação. Os dois slots DEVEM ser provedores diferentes do autor. Spec writer e implementer DEVEM usar o slot `author`. O agente de UX DEVE usar o modelo do papel `ux` (Grok 4.7, até você trocar o id). A revisão da ux-spec DEVE ocorrer numa sessão nova, sem o chat de quem desenhou.

### IV. Evidence before done

Uma entrega NÃO DEVE ser declarada pronta sem evidência no pull request: testes executados e, quando a mudança for visível, checagem no navegador ou no app com capturas. Quem faz o merge é uma pessoa, depois de ler essa evidência.

### V. Small, reversible slices

Cada issue DEVE caber numa spec que uma pessoa consegue ler de uma vez. Escopo que a spec não cita NÃO DEVE entrar no código. Se a spec estiver errada, o código para e a issue ganha `needs-info`.

## Product principles (edit)

Edite este bloco. Ele descreve o produto, não a fábrica.

<!-- EDITAR: substitua os colchetes pelo que você decidir. -->

- **Para quem é:** [quem abre o app e em que situação]
- **Qual problema:** [o que essa pessoa não consegue fazer hoje]
- **Promessa da primeira versão:** [uma frase que a v1 cumpre]
- **Nome genérico:** Fashion Retail App
- **Codinome:** `vitrine`
- **Superfície prevista:** aplicativo móvel, com catálogo, página de produto, sacola, checkout e conta
- **O que esta versão não é:** [escreva aqui o que fica de fora, para a spec não crescer sozinha]

### Decisões de produto ainda abertas

<!-- EDITAR: apague a linha quando decidir, ou escreva a decisão ao lado. -->

- [ ] A primeira versão é só o app, ou também um site?
- [ ] O checkout conclui uma compra de verdade ou simula o pedido?
- [ ] Dá para comprar sem criar conta?
- [ ] Qual idioma da interface?
- [ ] Quais telas entram no primeiro corte, e qual fica para depois?
- [ ] Onde o código do app vai morar: neste repositório ou em outro?

## Quality bar (edit)

Edite este bloco quando quiser apertar ou afrouxar a barra. Os princípios I–V continuam valendo.

<!-- EDITAR -->

- [ ] Todo fluxo visível da spec tem pelo menos uma captura no pull request.
- [ ] Estado vazio e estado de erro entram na evidência quando a spec os cita.
- [ ] Nenhum número de métrica é inventado. Se o painel não separa o custo, o registro diz isso.
- [ ] Texto de interface da v1: [idioma e tom que você escolher]
- [ ] Acessibilidade mínima da v1: WCAG 2.2 AA (edite se quiser outro nível)

## Out of scope (edit)

<!-- EDITAR: lista do que a fábrica não faz nesta fase. -->

- Construir o Fashion Retail App antes de uma spec de produto aprovada e de uma ux-spec aceita.
- Automação de deploy e de monitoramento (os papéis existem; os gatilhos, não).
- Escolher stack, loja de apps ou fornecedor de pagamento dentro desta constituição. Isso nasce na spec técnica, quando você já tiver aprovado o comportamento.

## Governance

- **Autoridade.** Os princípios I–V são portão. A seção `Constitution Check` da spec técnica DEVE confrontar o plano com eles. Conflito se resolve mudando a spec, o plano ou a tarefa. Não se resolve enfraquecendo o princípio no meio de uma entrega.
- **Emendas.** Mudança neste arquivo pede pull request, uma frase de motivo e um incremento de versão. MAJOR quando um princípio deixa de valer ou muda de sentido. MINOR quando entra princípio ou seção nova. PATCH quando a mudança é só clareza de texto.
- **Quem ratifica.** A pessoa product owner. Agente não ratifica a constituição.
- **Templates.** Se um princípio novo mudar o que a spec precisa conter, o template em `.specify/templates/` muda no mesmo pull request.

**Version**: 0.3.0 | **Ratified**: 2026-11-21 (rascunho; troque esta data quando você adotar o texto) | **Last Amended**: 2026-11-24

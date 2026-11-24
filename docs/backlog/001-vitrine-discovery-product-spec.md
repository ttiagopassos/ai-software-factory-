# Fashion Retail App (vitrine): discovery e especificação de produto

**Estado:** rascunho. Isto ainda não é uma issue do GitHub.

**Rótulo ao abrir:** `triage`

**Título sugerido da issue:** Fashion Retail App (vitrine): discovery e especificação de produto

## Contexto

A fábrica precisa de um primeiro produto para exercitar a esteira. O produto é um aplicativo móvel de e-commerce de moda, chamado de forma genérica **Fashion Retail App**. O codinome é `vitrine`.

O corte de produto previsto, sujeito à sua decisão, cobre:

- catálogo
- página de produto
- sacola
- checkout
- conta

## Objetivo desta issue

Entender o produto o bastante para escrever a **spec de produto** (`specs/<numero>-vitrine-discovery/spec.md`), pronta para o spec critic e para a sua leitura.

Esta issue para na spec de produto. Depois que você aceitar o comportamento, o próximo rótulo é `ready-for-ux`. A spec técnica vem depois da UX aceita. O formato dessa etapa está exemplificado em [`001-vitrine-ux-spec.md`](001-vitrine-ux-spec.md). Aquele arquivo não substitui a spec de produto.

## Restrição de fontes

A única fonte permitida é o comportamento observável publicamente em apps de varejo de moda (telas, fluxos e textos visíveis para qualquer pessoa). Também vale o que já está neste repositório.

É proibido usar código proprietário, dados proprietários ou documentos internos. O produto resultante é genérico: não reproduz uma marca, um catálogo real nem imagens de terceiros. Quando o app existir, imagem de produto será original, licenciada, ou placeholder.

## Fora de escopo

- Implementar o app ou abrir pull request de código. A stack já foi decidida no [ADR 0001](../adr/0001-stack-react-native-expo.md) (React Native com Expo, TypeScript). Esta issue não a reabre.
- Escrever a spec técnica (`plan.md`), salvo uma nota do que ela precisará decidir depois.
- Publicar nas lojas, cobrar pagamento real ou operar um ambiente.
- Copiar layout pixel a pixel de um app existente. A referência é o tipo de fluxo, não a identidade de uma empresa.

## Perguntas para você decidir

A triagem deve devolver estas perguntas se ainda estiverem abertas, com o rótulo `needs-info`:

1. A primeira versão é só aplicativo, ou também um site?
2. O checkout conclui uma compra ou simula o pedido?
3. Dá para comprar sem criar conta?
4. Qual é o idioma da interface?
5. As cinco áreas (catálogo, produto, sacola, checkout, conta) entram todas no primeiro corte?
6. O código do app fica neste repositório ou em outro? A recomendação registrada no ADR 0001 é um monorepo neste repositório, pasta `apps/vitrine`. A pergunta segue aberta.

## Pronto quando

- Existe `spec.md` a partir de `.specify/templates/spec-template.md`.
- Cada história P1 tem cenário Given / When / Then que dá para demonstrar.
- Decisão que você ainda não tomou está marcada como `NEEDS CLARIFICATION`, não resolvida pelo agente.
- A seção de fontes da spec repete a restrição deste rascunho.
- O spec critic comentou o pull request da spec numa sessão sem o chat de quem escreveu.
- O rótulo `ready-for-ux` não foi aplicado. Ele espera você aceitar a spec de produto.
- O rótulo `ready-to-implement` não foi aplicado.

## Como a fábrica trata esta issue

Triagem confirma o corte e as perguntas. Spec writer produz só a spec de produto. A UX só começa depois que você aplicar `ready-for-ux`. Ninguém implementa a partir deste rascunho.

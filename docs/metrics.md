# Métricas da fábrica

Quatro números para você ver se a fábrica está ficando mais barata, mais autônoma e mais segura. Preencha à mão. Não invente valor: se o painel do provedor não separar a conta, escreva "não separado" e use o custo do período dividido pelo número de PRs.

Um PR é um pull request: o pedido que incorpora uma alteração. Conte PRs de spec, de UX e de código. Se quiser olhar só código, filtre a coluna Tipo.

## Definições

**Custo por PR.** Soma, em dólares, do que os modelos gastaram naquela entrega (triagem, spec, crítica, UX, revisão da UX, implementação, revisão, verificação). Some o painel da xAI, o do Gemini e, quando o segundo juiz rodar, o do Claude. Se você anotar em reais, mantenha a mesma moeda em todas as linhas e escreva qual é no topo da tabela. Um pull request de UX entra na tabela com tipo `ux`, para o desenho não sumir dentro do custo do código.

**Custo por revisor.** Duas colunas, para você ver se o segundo juiz vale o que custa:

- **Juiz padrão.** O que o Gemini gastou na crítica da spec, na revisão da UX, na revisão de código e na verificação desta entrega. Se o painel não separar por modelo, escreva "não separado" e deixe a coluna em branco.
- **Segundo juiz.** O que o Claude gastou. Preencha só quando ele tiver rodado. Se não rodou, deixe em branco. Não escreva zero no lugar de "não rodou": zero significa que rodou e não gerou custo.

O custo total já inclui os dois. Não some as colunas de revisor de novo por cima do total.

**Interações humanas por PR.** Quantas vezes uma pessoa precisou agir. Conte cada um destes como 1:

- comentário seu numa issue ou num PR
- revisão sua enviada no GitHub
- mudança de rótulo feita por você, inclusive `ready-for-ux` e `ready-to-implement`
- revisão do designer, se houver, e o ato de colar ou dispensar o Figma
- pedido de ajuste
- o merge

Não conte mensagem de agente. Não conte o clique de abrir a issue, porque esse é o começo do relógio, não uma interação de correção.

**Cycle time.** Tempo de calendário desde a abertura da issue até o merge do PR que a conclui. Anote também, se quiser, o trecho só de construção: do rótulo `ready-to-implement` até o merge.

**Taxa de revert.** No período, quantos PRs já mergeados foram desfeitos ou precisaram de correção urgente depois do deploy. Fórmula: `revertidos / mergeados`. Exemplo: 1 desfeito em 10 merges é 10%. Um número alto significa que a verificação não pegou o problema.

## Registro por entrega

Copie a linha em branco e preencha. A primeira linha é exemplo, com números inventados: apague-a quando tiver uma entrega real.

| Entrega | Tipo | Issue | Aberto em | Merge em | Cycle time | Custo total (USD) | Juiz padrão (USD) | Segundo juiz (USD) | Interações humanas | Revertido? | Notas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EXEMPLO — apagar | código | #0 | 2026-01-01 | 2026-01-03 | 2 dias | 4,50 | 0,80 |  | 3 | não | Números fictícios. Segundo juiz não rodou, por isso a coluna está vazia |
|  |  |  |  |  |  |  |  |  |  |  |  |

Tipo: `spec`, `ux` ou `código`.

## Fechamento do período

| Período | PRs mergeados | Custo total | Custo médio por PR | Juiz padrão | Segundo juiz | Interações humanas (média) | Cycle time mediano | Revertidos | Taxa de revert |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AAAA-MM |  |  | custo total / PRs | soma da coluna | soma da coluna | soma das interações / PRs |  |  | revertidos / mergeados |

## O que este arquivo não faz

Não busca custo na API e não lê o GitHub sozinho. Quando o monitor rodar de verdade, ele pode citar uma linha daqui, desde que o número já esteja escrito por você ou copiado de um painel.

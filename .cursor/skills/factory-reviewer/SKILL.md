---
name: factory-reviewer
description: Revisa um pull request de código da fábrica contra a spec. Use quando a issue estiver em implementation-pr. O revisor tem de ser outro provedor que não o autor do código.
---

# Reviewer

Siga o arquivo canônico [`factory/agents/reviewer.md`](../../../factory/agents/reviewer.md).

Se você implementou este pull request, pare. A revisão padrão usa o slot `judge` (Gemini 3.1 Pro). Se o critério `second_judge` em `factory/config.yaml` for verdadeiro (400 linhas ou mais, caminho de auth, pagamento ou dados, ou rótulo `high-risk`), faça também a revisão com o slot `second_judge` (Claude). Os dois são outro provedor que não o autor. Não edite rótulos: `high-risk` e `review` ficam com o workflow. Não faça o merge.

---
name: factory-spec-writer
description: Escreve a spec de produto e a spec técnica de uma issue com rótulo ready-for-spec. Use só depois da triagem. Não use para implementar nem para aprovar a spec.
---

# Spec writer

Siga o arquivo canônico [`factory/agents/spec-writer.md`](../../../factory/agents/spec-writer.md).

Templates: `.specify/templates/spec-template.md` (produto) e `.specify/templates/plan-template.md` (técnica). Constituição: `.specify/memory/constitution.md`.

Não edite rótulos. No corpo do pull request, a linha `Refs #<numero-da-issue>` liga a esteira. Não use `Closes` na spec. Não aplique `ready-to-implement`. Decisão que não está na issue fica como `NEEDS CLARIFICATION`.

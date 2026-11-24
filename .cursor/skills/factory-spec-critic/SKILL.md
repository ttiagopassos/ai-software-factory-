---
name: factory-spec-critic
description: Critica uma spec já escrita e lista decisões em aberto. Use numa sessão nova, sem o histórico de quem escreveu a spec. Não use para redigir a spec nem para aprovar implementação.
---

# Spec critic

Siga o arquivo canônico [`factory/agents/spec-critic.md`](../../../factory/agents/spec-critic.md).

Leia somente `spec.md`, `plan.md`, a constituição, os templates e o diff do pull request da spec. Ignore chat anterior. Não escreva "aprovado", não edite rótulos e não aplique `ready-to-implement`. Se faltar decisão que trava a spec, peça `Aplicar rótulo: needs-info` numa linha sozinha.

O modelo deste papel é o slot `judge` em `factory/config.yaml` (Gemini 3.1 Pro, Google), outro provedor que não o autor da spec. Não chame o segundo juiz.

---
name: factory-triage
description: Triagem de issue da fábrica de software. Use quando a issue tiver o rótulo triage, ou quando for preciso classificar uma ideia antes da spec. Não use para implementar.
---

# Triagem

Siga o arquivo canônico [`factory/agents/triage.md`](../../../factory/agents/triage.md).

O modelo e os rótulos vigentes estão em [`factory/config.yaml`](../../../factory/config.yaml). Se este atalho divergir do arquivo do agente, o arquivo do agente vence. Se o arquivo do agente divergir do config em modelo ou rótulo, o config vence.

Não escreva spec e não altere código de produto. Não edite rótulos. Peça o próximo com uma linha sozinha: `Aplicar rótulo: ready-for-spec` ou `Aplicar rótulo: needs-info`. Não peça `ready-for-ux` nem `ready-to-implement`.

---
name: factory-ux
description: Desenha a ux-spec de uma issue com rótulo ready-for-ux, ou revisa essa ux-spec em ux-pr numa sessão nova com outro provedor. Use depois da spec de produto aprovada e antes da spec técnica. Não use para implementar.
---

# UX

Siga o arquivo canônico [`factory/agents/ux.md`](../../../factory/agents/ux.md).

Template: `.specify/templates/ux-spec-template.md`. O desenho sai em `specs/<numero>-<slug>/ux-spec.md`.

Autor: Grok 4.7, papel `ux` em `factory/config.yaml`. Revisão: slot `judge` (Gemini 3.1 Pro), sessão sem o chat de quem desenhou. Não chame o segundo juiz. Não edite rótulos. No corpo do pull request, use `Refs #<numero>`. Não aplique `ready-to-implement`. Figma e designer humano ficam no handoff, e são opcionais.

# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link para spec.md]

**Input**: Feature specification from `/specs/[###-feature-name]/spec.md` and UX spec from `/specs/[###-feature-name]/ux-spec.md`

<!--
Spec técnica. Títulos das seções em inglês para o Spec Kit.
Preencha em português. O que a spec de produto não decidiu continua como NEEDS CLARIFICATION.
-->

## Summary

[O que a spec de produto pede e qual abordagem técnica você propõe. Uma parágrafo.]

## Technical Context

**Language/Version**: [ex.: a definir, ou NEEDS CLARIFICATION]

**Primary Dependencies**: [bibliotecas principais, ou NEEDS CLARIFICATION]

**Storage**: [onde os dados ficam, ou N/A]

**Testing**: [como os testes rodam]

**Target Platform**: [ex.: app móvel, navegador, ou NEEDS CLARIFICATION]

**Project Type**: [ex.: mobile-app]

**Performance Goals**: [meta observável, ou NEEDS CLARIFICATION]

**Constraints**: [limites da constituição e da spec de produto]

**Scale/Scope**: [quantas telas ou fluxos esta entrega cobre]

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [ ] Princípio I. A solução usa só comportamento público observável e material deste repositório.
- [ ] Princípio II. A spec de produto e a ux-spec foram aceitas por uma pessoa. Este plano não inventa tela fora da ux-spec. `ready-to-implement` já foi aplicado por uma pessoa.
- [ ] Princípio III. Quem implementar não será quem revisa nem quem verifica.
- [ ] Princípio IV. O plano diz quais testes e quais telas precisam de evidência.
- [ ] Princípio V. O corte cabe numa leitura. O que ficou de fora está escrito.

Se algum item falhar e ainda assim seguir, registre em Complexity Tracking. Sem registro, o item bloqueia.

## Verification

Como o verifier vai provar esta entrega:

- **Testes automatizados:** [comando]
- **Fluxo visível:** [passos no navegador ou no app]
- **Capturas esperadas:** [lista curta dos estados]
- **Evidência no PR:** [onde o comentário cola comando, resultado e imagens]

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── spec.md
├── ux-spec.md
├── plan.md
└── tasks.md          # opcional; ainda não faz parte deste esqueleto
```

### Source Code (repository root)

```text
# Escolha uma estrutura quando a stack estiver decidida.
# Apague as opções que não forem usadas.

# Opção: app móvel
app/
├── features/
│   ├── catalog/
│   ├── product/
│   ├── cart/
│   ├── checkout/
│   └── account/
└── tests/
```

**Structure Decision**: [NEEDS CLARIFICATION até a stack e o repositório do app serem escolhidos, ou a decisão já tomada]

## Complexity Tracking

> Preencha só se Constitution Check tiver uma violação justificada.

| Violation | Why Needed | Simpler Alternative Rejected Because |
| --- | --- | --- |
| [princípio] | [necessidade atual] | [por que o caminho mais simples não serve] |

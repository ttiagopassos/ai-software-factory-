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

**Language/Version**: TypeScript no Expo (React Native). Este plano fixa a versão do SDK entre as versões estáveis do Expo na data dele.

**Primary Dependencies**: Expo, React Native e TypeScript. Outra biblioteca só entra se a spec de produto pedir o comportamento que ela cobre.

**Storage**: [onde os dados ficam, ou N/A]

**Testing**: [como os testes rodam]

**Target Platform**: Aplicativo iOS e Android via Expo. Expo Web entra no preview quando a tela desta entrega existir no navegador.

**Project Type**: mobile-app (Expo)

**Performance Goals**: [meta observável, ou NEEDS CLARIFICATION]

**Constraints**: Constituição (seção Stack) e ADR 0001. A stack é React Native com Expo (TypeScript). Este plano não reabre nativo, Flutter nem PWA. Segredos (`EXPO_TOKEN`, credenciais do BrowserStack) ficam no cofre que o Tiago cadastra.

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
- **Preview no celular (Tiago):** QR code do Expo ou link de EAS Update / Expo Go. O link publicado com EAS Update é o que continua válido depois que a sessão do agente acaba. O QR de `npx expo start` só vale enquanto essa sessão estiver no ar.
- **Preview web:** URL do Expo Web, quando a tela existir no navegador. Se a tela depender de algo que só o celular faz, uma frase diz o motivo e a URL fica de fora.
- **Capturas esperadas:** [lista curta dos estados, inclusive vazio e erro quando a spec os cita]
- **Aparelho real:** o verifier usa o BrowserStack como em `factory/agents/verifier.md`, quando as credenciais já estiverem cadastradas.
- **Evidência no PR:** [onde o comentário cola comando, resultado, links de preview e imagens]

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

A stack está decidida (Expo). Onde o código mora ainda é `NEEDS CLARIFICATION`. A recomendação, se a resposta for este repositório, é o monorepo abaixo. A alternativa é outro repositório, e este plano aponta o link. Enquanto a pergunta estiver aberta, o plano descreve a pasta e não a cria.

```text
apps/vitrine/
├── app/                  # rotas e telas Expo (TypeScript)
│   ├── catalog/
│   ├── product/
│   ├── cart/
│   ├── checkout/
│   └── account/
├── app.json
└── package.json
```

**Structure Decision**: React Native com Expo (TypeScript), ADR 0001. Local do código: [NEEDS CLARIFICATION — recomendado `apps/vitrine` neste repositório; alternativa: outro repositório]

## Complexity Tracking

> Preencha só se Constitution Check tiver uma violação justificada.

| Violation | Why Needed | Simpler Alternative Rejected Because |
| --- | --- | --- |
| [princípio] | [necessidade atual] | [por que o caminho mais simples não serve] |

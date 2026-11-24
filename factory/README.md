# Agentes da fábrica

Cada arquivo desta pasta é a definição versionada de um papel. O Cursor também enxerga um atalho em `.cursor/skills/`, e esse atalho manda ler o arquivo daqui. Se os dois divergirem, este arquivo manda.

Nenhum agente edita rótulo. Quem abre pull request escreve `Refs #N` no corpo. O workflow `.github/workflows/factory-transitions.yml` troca a etapa. `ready-for-ux` e `ready-to-implement` continuam com uma pessoa.

O modelo de cada papel está em [`config.yaml`](config.yaml).

| Arquivo | Papel | Modelo sugerido |
| --- | --- | --- |
| [triage.md](agents/triage.md) | Classifica a issue | Grok (autor) |
| [spec-writer.md](agents/spec-writer.md) | Escreve a spec de produto e, depois da UX, a técnica | Grok (autor) |
| [spec-critic.md](agents/spec-critic.md) | Acha decisões em aberto na spec de produto | Gemini 3.1 Pro (juiz) |
| [ux.md](agents/ux.md) | Desenha a experiência e prepara o handoff | Grok 4.7 (autor). Revisão: Gemini 3.1 Pro |
| [implementer.md](agents/implementer.md) | Implementa a spec aprovada | Grok (autor) |
| [reviewer.md](agents/reviewer.md) | Revisa o código | Gemini 3.1 Pro. Claude só se o PR for grande ou arriscado |
| [verifier.md](agents/verifier.md) | Prova com testes, preview do Expo e BrowserStack em aparelho real | Gemini 3.1 Pro (juiz) |
| [monitor.md](agents/monitor.md) | Traz o que aconteceu depois do deploy | Grok (autor) |

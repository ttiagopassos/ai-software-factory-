# Agentes da fábrica

Cada arquivo desta pasta é a definição versionada de um papel. O Cursor também enxerga um atalho em `.cursor/skills/`, e esse atalho manda ler o arquivo daqui. Se os dois divergirem, este arquivo manda.

O modelo de cada papel está em [`config.yaml`](config.yaml).

| Arquivo | Papel | Modelo sugerido |
| --- | --- | --- |
| [triage.md](agents/triage.md) | Classifica a issue | Grok (autor) |
| [spec-writer.md](agents/spec-writer.md) | Escreve as duas specs | Grok (autor) |
| [spec-critic.md](agents/spec-critic.md) | Acha decisões em aberto | Outro provedor (juiz) |
| [implementer.md](agents/implementer.md) | Implementa a spec aprovada | Grok (autor) |
| [reviewer.md](agents/reviewer.md) | Revisa o código | Outro provedor (juiz) |
| [verifier.md](agents/verifier.md) | Prova com testes e evidência visível | Outro provedor (juiz) |
| [monitor.md](agents/monitor.md) | Traz o que aconteceu depois do deploy | Grok (autor) |

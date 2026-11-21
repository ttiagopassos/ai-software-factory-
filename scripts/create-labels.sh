#!/usr/bin/env bash
# Cria ou atualiza os rótulos da fábrica no GitHub.
# Uso, na raiz do repositório, com o GitHub CLI autenticado:
#   bash scripts/create-labels.sh
# Ver os comandos sem chamar o GitHub:
#   DRY_RUN=1 bash scripts/create-labels.sh

set -euo pipefail

# nome|cor|descrição
# A descrição do GitHub aceita no máximo 100 caracteres.
LABELS=(
  "triage|FBCA04|Ideia nova. A triagem classifica e encaminha."
  "ready-for-spec|C5DEF5|Triagem concluída. Pode escrever a spec de produto e a técnica."
  "spec-pr|1D76DB|Spec em pull request. Falta crítica e aprovação humana."
  "ready-to-implement|0E8A16|Uma pessoa aprovou a spec. A implementação pode começar."
  "implementation-pr|0052CC|Código em pull request. Falta revisão e verificação."
  "review|D93F0B|Revisão de código e verificação com evidências."
  "done|6F42C1|Entregue. O pull request foi aceito e incorporado."
  "needs-info|D4C5F9|Pausa. Falta uma decisão de uma pessoa."
)

DRY_RUN="${DRY_RUN:-0}"

if [[ "$DRY_RUN" != "1" ]]; then
  if ! command -v gh >/dev/null 2>&1; then
    echo "Instale o GitHub CLI (gh) e autentique com: gh auth login" >&2
    exit 1
  fi
fi

for row in "${LABELS[@]}"; do
  IFS='|' read -r name color description <<<"$row"
  if ((${#description} > 100)); then
    echo "Descrição longa demais para o rótulo ${name} (${#description} caracteres)." >&2
    exit 1
  fi
  if [[ "$DRY_RUN" == "1" ]]; then
    printf 'gh label create %q --color %q --description %q --force\n' "$name" "$color" "$description"
  else
    gh label create "$name" --color "$color" --description "$description" --force
  fi
done

if [[ "$DRY_RUN" == "1" ]]; then
  echo "Dry run: nenhum rótulo foi criado."
else
  echo "Rótulos da fábrica criados ou atualizados."
fi

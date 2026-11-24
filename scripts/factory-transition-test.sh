#!/usr/bin/env bash
# Testes da esteira de rótulos. Não chama o GitHub.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# shellcheck disable=SC1091
source "$ROOT/scripts/factory-transition-lib.sh"

fail=0

check() {
  local name="$1"
  local expected="$2"
  local actual="$3"
  if [[ "$expected" != "$actual" ]]; then
    echo "FAIL ${name}"
    echo "  esperado: ${expected}"
    echo "  obtido:   ${actual}"
    fail=1
  else
    echo "ok ${name}"
  fi
}

plan() {
  plan_issue_actions "$@"
}

check "refs" "12" "$(extract_issue_numbers "Refs #12")"
check "closes" "3" "$(extract_issue_numbers "Closes #3")"
check "refs dois-pontos" $'8\n9' "$(extract_issue_numbers $'refs: #8\nCloses #9')"
check "ignora see" "" "$(extract_issue_numbers "veja #4 e Fixes #4")"
check "ignora ref singular" "" "$(extract_issue_numbers "Ref #4")"
check "sem repetir" "7" "$(extract_issue_numbers "Refs #7 e também Refs #7")"
check "não pega prefixo" "" "$(extract_issue_numbers "REFERENCES #1")"

check "só spec" "spec" "$(printf '%s\n' "specs/7-home/spec.md" | classify_files)"
check "duas specs" "spec" "$(printf '%s\n' "specs/7-home/spec.md" "specs/8-sacola/spec.md" | classify_files)"
check "spec e readme" "none" "$(printf '%s\n' "specs/7-home/spec.md" "README.md" | classify_files)"
check "spec e ux" "ux" "$(printf '%s\n' "specs/7-home/spec.md" "specs/7-home/ux-spec.md" | classify_files)"
check "ux-spec" "ux" "$(printf '%s\n' "specs/7-home/ux-spec.md" | classify_files)"
check "doc de ux" "ux" "$(printf '%s\n' "docs/backlog/001-vitrine-ux-spec.md" | classify_files)"
check "template ux" "ux" "$(printf '%s\n' ".specify/templates/ux-spec-template.md" | classify_files)"
check "plan não é etapa" "none" "$(printf '%s\n' "specs/7-home/plan.md" | classify_files)"
check "apps" "code" "$(printf '%s\n' "apps/vitrine/App.tsx" | classify_files)"
check "apps e spec" "code" "$(printf '%s\n' "apps/vitrine/App.tsx" "specs/7-home/spec.md" | classify_files)"
check "docs comum" "none" "$(printf '%s\n' "docs/metrics.md" | classify_files)"

risk_of() {
  local classification="$1"
  shift
  printf '%s\n' "$@" | is_high_risk "$classification"
}

check "399 linhas" "no" "$(risk_of code $'399\t0\tapps/vitrine/App.tsx')"
check "400 linhas" "yes" "$(risk_of code $'200\t200\tapps/vitrine/App.tsx')"
check "lockfile fora da conta" "no" "$(risk_of code $'1000\t0\tapps/vitrine/package-lock.json' $'10\t0\tapps/vitrine/App.tsx')"
check "lockfile mais 400" "yes" "$(risk_of code $'1000\t0\tyarn.lock' $'400\t0\tapps/vitrine/App.tsx')"
check "caminho auth" "yes" "$(risk_of code $'1\t0\tapps/vitrine/src/Auth/Login.tsx')"
check "caminho checkout" "yes" "$(risk_of code $'1\t0\tapps/vitrine/src/checkout/Cart.tsx')"
check "caminho conta" "yes" "$(risk_of code $'1\t0\tapps/vitrine/src/account/Profile.tsx')"
check "spec grande não é high-risk" "no" "$(risk_of spec $'500\t0\tspecs/3-checkout/spec.md')"
check "doc de auth sem código" "no" "$(risk_of none $'10\t0\tdocs/auth.md')"

check "spec abre" "$(printf '%s\n' "REMOVE ready-for-spec" "ADD spec-pr")" \
  "$(plan pull_request opened false spec no "" "" ready-for-spec)"

check "spec não volta" "" \
  "$(plan pull_request opened false spec no "" "" review)"

check "spec no merge não vira ready-for-ux" "COMMENT spec-merged" \
  "$(plan pull_request closed true spec no "" "" spec-pr)"

check "ux abre com portão" "$(printf '%s\n' "REMOVE ready-for-ux" "ADD ux-pr")" \
  "$(plan pull_request opened false ux no "" "" ready-for-ux)"

check "ux sem portão não avança" "COMMENT ux-blocked" \
  "$(plan pull_request opened false ux no "" "" spec-pr)"

check "ux no merge não vira ready-to-implement" "COMMENT ux-merged" \
  "$(plan pull_request closed true ux no "" "" ux-pr)"

check "código abre" "$(printf '%s\n' "REMOVE ready-to-implement" "ADD implementation-pr")" \
  "$(plan pull_request opened false code no "" "" ready-to-implement)"

check "código sem portão não avança" "COMMENT code-blocked" \
  "$(plan pull_request opened false code no "" "" ux-pr)"

check "código no merge vira done" "$(printf '%s\n' "REMOVE implementation-pr" "REMOVE review" "ADD done")" \
  "$(plan pull_request closed true code no "" "" implementation-pr review)"

check "código fechado sem merge" "" \
  "$(plan pull_request closed false code no "" "" implementation-pr)"

check "high-risk no código" "$(printf '%s\n' "REMOVE ready-to-implement" "ADD implementation-pr" "ADD high-risk")" \
  "$(plan pull_request opened false code yes "" "" ready-to-implement)"

check "high-risk some se já existe" "REMOVE ready-to-implement
ADD implementation-pr" \
  "$(plan pull_request synchronize false code yes "" "" ready-to-implement high-risk)"

check "revisão de código" "$(printf '%s\n' "REMOVE implementation-pr" "ADD review")" \
  "$(plan pull_request_review submitted false code no "" "" implementation-pr)"

check "revisão antes do rótulo de código" "$(printf '%s\n' "REMOVE ready-to-implement" "ADD review")" \
  "$(plan pull_request_review submitted false code no "" "" ready-to-implement)"

check "revisão de spec não muda etapa" "" \
  "$(plan pull_request_review submitted false spec no "" "" spec-pr)"

check "revisão sem portão não muda etapa" "" \
  "$(plan pull_request_review submitted false code no "" "" ux-pr)"

check "triagem pede spec" "$(printf '%s\n' "REMOVE triage" "ADD ready-for-spec")" \
  "$(plan issue_comment created false none no "" "add ready-for-spec" triage)"

check "needs-info não tira a etapa" "ADD needs-info" \
  "$(plan issue_comment created false none no "" "add needs-info" triage)"

check "tira needs-info" "REMOVE needs-info" \
  "$(plan issue_comment created false none no "" "remove needs-info" triage needs-info)"

check "não volta para spec por comentário" "" \
  "$(plan issue_comment created false none no "" "add ready-for-spec" implementation-pr)"

check "portão humano no comentário é ignorado" "" \
  "$(plan issue_comment created false none no "" "add ready-to-implement" ux-pr)"

check "triage só em issue sem etapa" "ADD triage" \
  "$(plan issue_comment created false none no "" "add triage")"

check "triage não reseta a esteira" "" \
  "$(plan issue_comment created false none no "" "add triage" implementation-pr)"

check "pessoa aplica ready-for-ux" "$(printf '%s\n' "REMOVE spec-pr")" \
  "$(plan issues labeled false none no ready-for-ux "" spec-pr needs-info high-risk ready-for-ux)"

check "high-risk aplicado não mexe na etapa" "" \
  "$(plan issues labeled false none no high-risk "" implementation-pr high-risk)"

check "pessoa aplica ready-to-implement" "$(printf '%s\n' "REMOVE ux-pr")" \
  "$(plan issues labeled false none no ready-to-implement "" ux-pr needs-info ready-to-implement)"

marker="$(comment_marker spec-merged)"
body="$(comment_body spec-merged)"
case "$body" in
  *"$marker"*) echo "ok marcador da spec" ;;
  *) echo "FAIL marcador da spec"; fail=1 ;;
esac
case "$body" in
  *ready-for-ux*) echo "ok texto pede ready-for-ux" ;;
  *) echo "FAIL texto pede ready-for-ux"; fail=1 ;;
esac
ux_body="$(comment_body ux-merged)"
case "$ux_body" in
  *ready-to-implement*) echo "ok texto pede ready-to-implement" ;;
  *) echo "FAIL texto pede ready-to-implement"; fail=1 ;;
esac

commands="$(printf '%s\n' "Olha só." "Aplicar rótulo: ready-to-implement" "Aplicar rótulo: ready-for-spec" "Aplicar rótulo: needs-info" | parse_label_commands)"
check "comandos permitidos" "$(printf '%s\n' "add ready-for-spec" "add needs-info")" "$commands"

config_paths="$(awk '
  $0 ~ /path_contains:/ {p=1; next}
  p && $0 ~ /^        - / {gsub(/^        - /,""); print; next}
  p && $0 ~ /^      [a-z]/ {exit}
' "$ROOT/factory/config.yaml")"
lib_paths="$(printf '%s\n' "${SENSITIVE_FRAGMENTS[@]}")"
check "lista sensível igual ao config" "$config_paths" "$lib_paths"

config_locks="$(awk '
  $0 ~ /exclude_files:/ {p=1; next}
  p && $0 ~ /^          - / {gsub(/^          - /,""); print; next}
  p && $0 ~ /^      [a-z]/ {exit}
' "$ROOT/factory/config.yaml")"
lib_locks="$(printf '%s\n' "${LOCKFILES[@]}")"
check "lockfiles iguais ao config" "$config_locks" "$lib_locks"

run_script() {
  local event_name="$1"
  local json="$2"
  local dir
  dir="$(mktemp -d)"
  printf '%s\n' "$json" >"${dir}/event.json"
  DRY_RUN=1 \
    GITHUB_EVENT_NAME="$event_name" \
    GITHUB_EVENT_PATH="${dir}/event.json" \
    GITHUB_REPOSITORY="acme/factory" \
    bash "$ROOT/scripts/factory-transitions.sh"
  rm -rf "$dir"
}

spec_open='{"action":"opened","pull_request":{"number":12,"merged":false,"body":"Refs #7\n\nTexto."}}'
out="$(FILES_TSV=$'12\t3\tspecs/7-home/spec.md\n' ISSUE_LABELS_7="ready-for-spec" run_script pull_request "$spec_open")"
check "script spec" "$(printf '%s\n' "REMOVE issue 7 ready-for-spec" "ADD issue 7 spec-pr")" "$out"

code_open='{"action":"opened","pull_request":{"number":12,"merged":false,"body":"Closes #7"}}'
out="$(FILES_TSV=$'200\t200\tapps/vitrine/App.tsx' ISSUE_LABELS_7="ready-to-implement" run_script pull_request "$code_open")"
check "script código" "$(printf '%s\n' "REMOVE issue 7 ready-to-implement" "ADD issue 7 implementation-pr" "ADD issue 7 high-risk" "ADD pr 12 high-risk")" "$out"

missing='{"action":"opened","pull_request":{"number":12,"merged":false,"body":"sem ligação"}}'
out="$(FILES_TSV=$'1\t0\tspecs/7-home/spec.md' run_script pull_request "$missing")"
check "script sem refs" "COMMENT pr 12 missing-ref" "$out"

merged='{"action":"closed","pull_request":{"number":12,"merged":true,"body":"Refs #7"}}'
out="$(FILES_TSV=$'1\t0\tspecs/7-home/spec.md' ISSUE_LABELS_7="spec-pr" run_script pull_request "$merged")"
check "script merge da spec" "COMMENT issue 7 spec-merged" "$out"
case "$out" in
  *ready-for-ux*) echo "FAIL script não pode aplicar ready-for-ux"; fail=1 ;;
  *) echo "ok script não aplica ready-for-ux" ;;
esac

ux_merged='{"action":"closed","pull_request":{"number":12,"merged":true,"body":"Refs #7"}}'
out="$(FILES_TSV=$'1\t0\tspecs/7-home/ux-spec.md' ISSUE_LABELS_7="ux-pr" run_script pull_request "$ux_merged")"
check "script merge da ux" "COMMENT issue 7 ux-merged" "$out"
case "$out" in
  *ready-to-implement*) echo "FAIL script não pode aplicar ready-to-implement"; fail=1 ;;
  *) echo "ok script não aplica ready-to-implement" ;;
esac

review='{"action":"submitted","pull_request":{"number":12,"merged":false,"body":"Refs #7"}}'
out="$(FILES_TSV=$'1\t0\tapps/vitrine/App.tsx' ISSUE_LABELS_7="implementation-pr" run_script pull_request_review "$review")"
check "script revisão" "$(printf '%s\n' "REMOVE issue 7 implementation-pr" "ADD issue 7 review")" "$out"

comment_event='{"action":"created","comment":{"user":{"login":"agente"},"body":"Aplicar rótulo: ready-for-spec"},"issue":{"number":7}}'
out="$(ISSUE_LABELS_7="triage" run_script issue_comment "$comment_event")"
check "script comentário da triagem" "$(printf '%s\n' "REMOVE issue 7 triage" "ADD issue 7 ready-for-spec")" "$out"

bot_event='{"action":"created","comment":{"user":{"login":"github-actions[bot]"},"body":"Aplicar rótulo: ready-for-spec"},"issue":{"number":7}}'
out="$(ISSUE_LABELS_7="triage" run_script issue_comment "$bot_event")"
check "script ignora o próprio bot" "" "$out"

labeled='{"action":"labeled","label":{"name":"ready-for-ux"},"issue":{"number":7}}'
out="$(ISSUE_LABELS_7="spec-pr needs-info high-risk ready-for-ux" run_script issues "$labeled")"
check "script rótulo humano" "REMOVE issue 7 spec-pr" "$out"

if (( fail == 0 )); then
  echo "Todos os testes passaram."
else
  echo "Houve falha."
  exit 1
fi

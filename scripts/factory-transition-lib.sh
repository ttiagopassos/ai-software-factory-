#!/usr/bin/env bash
# Funções puras da esteira de rótulos. Não chamam o GitHub.
# O workflow .github/workflows/factory-transitions.yml usa scripts/factory-transitions.sh.

# Espelha factory/config.yaml, second_judge.criterion.path_contains.
SENSITIVE_FRAGMENTS=(
  auth
  login
  session
  password
  credential
  payment
  checkout
  billing
  account
  address
  profile
)

# Espelha factory/config.yaml, second_judge.criterion.diff_lines.exclude_files.
LOCKFILES=(
  package-lock.json
  yarn.lock
  pnpm-lock.yaml
  Cargo.lock
)

STAGE_ORDER=(
  triage
  ready-for-spec
  spec-pr
  ready-for-ux
  ux-pr
  ready-to-implement
  implementation-pr
  review
  "done"
)

stage_rank() {
  case "$1" in
    triage) echo 0 ;;
    ready-for-spec) echo 1 ;;
    spec-pr) echo 2 ;;
    ready-for-ux) echo 3 ;;
    ux-pr) echo 4 ;;
    ready-to-implement) echo 5 ;;
    implementation-pr) echo 6 ;;
    review) echo 7 ;;
    "done") echo 8 ;;
    *) echo -1 ;;
  esac
}

is_stage_label() {
  [[ "$(stage_rank "$1")" != "-1" ]]
}

has_label() {
  local want="$1"
  shift
  local label
  for label in "$@"; do
    [[ "$label" == "$want" ]] && return 0
  done
  return 1
}

highest_stage() {
  local best="" best_rank=-1 rank label
  for label in "$@"; do
    rank="$(stage_rank "$label")"
    if (( rank > best_rank )); then
      best="$label"
      best_rank=$rank
    fi
  done
  printf '%s' "$best"
}

is_lockfile() {
  local base="${1##*/}"
  local name
  for name in "${LOCKFILES[@]}"; do
    [[ "$base" == "$name" ]] && return 0
  done
  return 1
}

is_code_path() {
  [[ "$1" == apps/* ]]
}

is_ux_path() {
  local f="${1,,}"
  [[ "$f" =~ ^specs/[^/]+/ux-spec\.md$ ]] && return 0
  [[ "$f" == ".specify/templates/ux-spec-template.md" ]] && return 0
  [[ "$f" == docs/*ux* ]] && return 0
  return 1
}

is_spec_path() {
  local f="${1,,}"
  [[ "$f" =~ ^specs/[^/]+/spec\.md$ ]]
}

# Nomes de arquivo, um por linha. Imprime spec, ux, code ou none.
classify_files() {
  local file code=0 ux=0 spec=0 other=0
  while IFS= read -r file || [[ -n "${file:-}" ]]; do
    [[ -z "${file:-}" ]] && continue
    if is_code_path "$file"; then
      code=1
    elif is_ux_path "$file"; then
      ux=1
    elif is_spec_path "$file"; then
      spec=1
    else
      other=1
    fi
    file=""
  done
  if (( code == 1 )); then
    echo code
  elif (( ux == 1 )); then
    echo ux
  elif (( spec == 1 && other == 0 )); then
    echo spec
  else
    echo none
  fi
}

# TSV: adições, remoções, caminho. Imprime só o caminho.
tsv_filenames() {
  local add="" del="" path=""
  while IFS=$'\t' read -r add del path || [[ -n "${add:-}${del:-}${path:-}" ]]; do
    [[ -z "${path:-}" ]] && continue
    printf '%s\n' "$path"
    add=""
    del=""
    path=""
  done
}

# TSV: adições, remoções, caminho. Imprime yes ou no.
# high-risk só em PR de código (apps/**). Lockfiles não entram na conta.
is_high_risk() {
  local classification="$1"
  local total=0 sensitive=0 add="" del="" path="" lower frag
  while IFS=$'\t' read -r add del path || [[ -n "${add:-}${del:-}${path:-}" ]]; do
    [[ -z "${path:-}" ]] && continue
    if ! is_lockfile "$path"; then
      total=$((total + ${add:-0} + ${del:-0}))
      lower="${path,,}"
      for frag in "${SENSITIVE_FRAGMENTS[@]}"; do
        if [[ "$lower" == *"$frag"* ]]; then
          sensitive=1
        fi
      done
    fi
    add=""
    del=""
    path=""
  done
  if [[ "$classification" != "code" ]]; then
    echo no
    return 0
  fi
  if (( sensitive == 1 || total >= 400 )); then
    echo yes
  else
    echo no
  fi
}

# Corpo do PR. Imprime os números, um por linha, sem repetir.
# Aceita "Refs #N" e "Closes #N", com maiúsculas ou minúsculas e dois-pontos opcional.
extract_issue_numbers() {
  local body="$1"
  local seen=$'\n' n
  while [[ "$body" =~ (^|[^[:alnum:]_])([Rr]efs|[Cc]loses)[[:space:]]*:?[[:space:]]*\#([0-9]+) ]]; do
    n="${BASH_REMATCH[3]}"
    if [[ "$seen" != *$'\n'"${n}"$'\n'* ]]; then
      printf '%s\n' "$n"
      seen="${seen}${n}"$'\n'
    fi
    body="${body#*"${BASH_REMATCH[0]}"}"
  done
}

trim_line() {
  local s="$1"
  s="${s#"${s%%[![:space:]]*}"}"
  s="${s%"${s##*[![:space:]]}"}"
  printf '%s' "$s"
}

# Comentário, uma linha por comando permitido. Rótulos de portão humano são ignorados.
parse_label_commands() {
  local line trimmed
  while IFS= read -r line || [[ -n "${line:-}" ]]; do
    trimmed="$(trim_line "$line")"
    case "$trimmed" in
      "Aplicar rótulo: ready-for-spec") echo "add ready-for-spec" ;;
      "Aplicar rótulo: needs-info") echo "add needs-info" ;;
      "Aplicar rótulo: triage") echo "add triage" ;;
      "Remover rótulo: needs-info") echo "remove needs-info" ;;
    esac
    line=""
  done
}

comment_marker() {
  case "$1" in
    spec-merged) printf '%s' 'factory-transitions: spec-merged' ;;
    ux-merged) printf '%s' 'factory-transitions: ux-merged' ;;
    ux-blocked) printf '%s' 'factory-transitions: ux-blocked' ;;
    code-blocked) printf '%s' 'factory-transitions: code-blocked' ;;
    missing-ref) printf '%s' 'factory-transitions: missing-ref' ;;
    *) return 1 ;;
  esac
}

comment_body() {
  local kind="$1"
  local marker
  marker="$(comment_marker "$kind")"
  case "$kind" in
    spec-merged)
      cat <<EOF
A spec de produto entrou na branch principal.

A constituição pede que uma pessoa aplique o rótulo \`ready-for-ux\`. Esse rótulo autoriza o desenho, não o código. Eu não aplico esse rótulo.

<!-- ${marker} -->
EOF
      ;;
    ux-merged)
      cat <<EOF
A UX foi incorporada na branch principal.

Falta o ok humano. Aplique \`ready-to-implement\` só depois da revisão por outro provedor e do handoff marcado como aprovado ou dispensado. Eu não aplico esse rótulo.

<!-- ${marker} -->
EOF
      ;;
    ux-blocked)
      cat <<EOF
Este pull request mexe na UX, mas a constituição pede que uma pessoa aplique \`ready-for-ux\` antes do desenho. Eu não apliquei \`ux-pr\`.

<!-- ${marker} -->
EOF
      ;;
    code-blocked)
      cat <<EOF
Este pull request mexe em código, mas a constituição pede o rótulo \`ready-to-implement\`, aplicado por uma pessoa, antes da implementação. Eu não apliquei \`implementation-pr\`.

<!-- ${marker} -->
EOF
      ;;
    missing-ref)
      cat <<EOF
Não achei \`Refs #N\` nem \`Closes #N\` no corpo deste pull request. Sem essa linha, a esteira não troca o rótulo da issue.

<!-- ${marker} -->
EOF
      ;;
    *)
      return 1
      ;;
  esac
}

# Imprime REMOVE, ADD e COMMENT. Não chama o GitHub.
# Uso: plan_issue_actions EVENT ACTION MERGED CLASSIFICATION HIGH_RISK ADDED_LABEL COMMANDS [LABELS...]
plan_issue_actions() {
  local event="$1"
  local action="$2"
  local merged="$3"
  local classification="$4"
  local high_risk="$5"
  local added_label="$6"
  local commands="$7"
  shift 7
  local labels=("$@")
  local highest removes=() adds=() comment=""

  highest="$(highest_stage "${labels[@]+"${labels[@]}"}")"

  remove_if_present() {
    local label="$1"
    has_label "$label" "${labels[@]+"${labels[@]}"}" || return 0
    local existing
    for existing in "${removes[@]+"${removes[@]}"}"; do
      [[ "$existing" == "$label" ]] && return 0
    done
    removes+=("$label")
  }

  add_if_missing() {
    local label="$1"
    has_label "$label" "${labels[@]+"${labels[@]}"}" && return 0
    local existing
    for existing in "${adds[@]+"${adds[@]}"}"; do
      [[ "$existing" == "$label" ]] && return 0
    done
    adds+=("$label")
  }

  remove_other_stages() {
    local keep="$1"
    local stage
    for stage in "${STAGE_ORDER[@]}"; do
      [[ "$stage" == "$keep" ]] && continue
      remove_if_present "$stage"
    done
  }

  # Imprime o alvo se a etapa pode avançar. Vazio se ficaria no mesmo lugar ou voltaria.
  advance_target() {
    local next="$1"
    local next_rank current_rank
    next_rank="$(stage_rank "$next")"
    if [[ -z "$highest" ]]; then
      current_rank=-1
    else
      current_rank="$(stage_rank "$highest")"
    fi
    if (( next_rank > current_rank )); then
      printf '%s' "$next"
    fi
    return 0
  }

  apply_stage() {
    local next advanced
    next="$1"
    advanced="$(advance_target "$next")"
    [[ -z "$advanced" ]] && return 0
    add_if_missing "$advanced"
    remove_other_stages "$advanced"
    highest="$advanced"
  }

  # gate é a etapa mínima que já precisa estar na issue.
  enter_stage() {
    local next="$1"
    local gate_name="$2"
    local gate_rank current_rank
    gate_rank="$(stage_rank "$gate_name")"
    if [[ -z "$highest" ]]; then
      current_rank=-1
    else
      current_rank="$(stage_rank "$highest")"
    fi
    if (( current_rank < gate_rank )); then
      return 1
    fi
    apply_stage "$next"
    return 0
  }

  note_high_risk() {
    if [[ "$high_risk" == "yes" ]]; then
      add_if_missing high-risk
    fi
  }

  case "$event" in
    pull_request)
      case "$action" in
        opened|reopened|synchronize|edited)
          case "$classification" in
            spec)
              apply_stage spec-pr
              ;;
            ux)
              if ! enter_stage ux-pr ready-for-ux; then
                comment="ux-blocked"
              fi
              ;;
            code)
              if ! enter_stage implementation-pr ready-to-implement; then
                comment="code-blocked"
              fi
              note_high_risk
              ;;
          esac
          ;;
        closed)
          if [[ "$merged" == "true" ]]; then
            case "$classification" in
              spec) comment="spec-merged" ;;
              ux) comment="ux-merged" ;;
              code)
                apply_stage "done"
                note_high_risk
                ;;
            esac
          fi
          ;;
      esac
      ;;
    pull_request_review)
      if [[ "$action" == "submitted" && "$merged" != "true" && "$classification" == "code" ]]; then
        if ! enter_stage review ready-to-implement; then
          :
        fi
        note_high_risk
      fi
      ;;
    issue_comment)
      local cmd
      while IFS= read -r cmd; do
        [[ -z "$cmd" ]] && continue
        case "$cmd" in
          "add ready-for-spec") apply_stage ready-for-spec ;;
          "add triage")
            if [[ -z "$highest" ]]; then
              apply_stage triage
            fi
            ;;
          "add needs-info") add_if_missing needs-info ;;
          "remove needs-info") remove_if_present needs-info ;;
        esac
      done <<<"$commands"
      ;;
    issues)
      if [[ "$action" == "labeled" ]] && is_stage_label "$added_label"; then
        remove_other_stages "$added_label"
      fi
      ;;
  esac

  local label
  for label in "${removes[@]+"${removes[@]}"}"; do
    printf 'REMOVE %s\n' "$label"
  done
  for label in "${adds[@]+"${adds[@]}"}"; do
    printf 'ADD %s\n' "$label"
  done
  if [[ -n "$comment" ]]; then
    printf 'COMMENT %s\n' "$comment"
  fi
}

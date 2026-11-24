#!/usr/bin/env bash
# Troca o rótulo da issue ligada no corpo do pull request.
# O workflow .github/workflows/factory-transitions.yml chama este script.
# DRY_RUN=1 só imprime as ações, sem chamar o GitHub.
# Nos testes, FILES_TSV e ISSUE_LABELS_<número> substituem o gh.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$ROOT/factory-transition-lib.sh"

DRY_RUN="${DRY_RUN:-0}"
REPO="${GITHUB_REPOSITORY:-}"
EVENT_NAME="${GITHUB_EVENT_NAME:-}"
EVENT_PATH="${GITHUB_EVENT_PATH:-${EVENT_PATH:-}}"

die() {
  echo "$*" >&2
  exit 1
}

require_repo() {
  [[ -n "$REPO" ]] || die "GITHUB_REPOSITORY vazio."
}

load_files_tsv() {
  if [[ -n "${FILES_TSV+x}" ]]; then
    printf '%s' "$FILES_TSV"
    return 0
  fi
  local pr="$1"
  require_repo
  gh api --paginate "repos/${REPO}/pulls/${pr}/files" \
    --jq '.[] | [.additions, .deletions, .filename] | @tsv'
}

load_issue_labels() {
  local number="$1"
  local var="ISSUE_LABELS_${number}"
  if [[ -n "${!var+x}" ]]; then
    # shellcheck disable=SC2086
    printf '%s\n' ${!var}
    return 0
  fi
  require_repo
  gh issue view "$number" --repo "$REPO" --json labels --jq '.labels[].name'
}

pr_has_label() {
  local label="$1"
  local pr="$2"
  if [[ -n "${PR_LABELS+x}" ]]; then
    # shellcheck disable=SC2086
    if has_label "$label" ${PR_LABELS}; then
      return 0
    fi
    return 1
  fi
  [[ "$DRY_RUN" == "1" ]] && return 1
  require_repo
  local name
  while IFS= read -r name; do
    [[ "$name" == "$label" ]] && return 0
  done < <(gh pr view "$pr" --repo "$REPO" --json labels --jq '.labels[].name')
  return 1
}

comment_exists() {
  local number="$1"
  local marker="$2"
  local body
  [[ "$DRY_RUN" == "1" ]] && return 1
  require_repo
  while IFS= read -r body; do
    [[ "$body" == *"$marker"* ]] && return 0
  done < <(gh api --paginate "repos/${REPO}/issues/${number}/comments" --jq '.[].body')
  return 1
}

add_label() {
  local kind="$1"
  local number="$2"
  local label="$3"
  if [[ "$DRY_RUN" == "1" ]]; then
    printf 'ADD %s %s %s\n' "$kind" "$number" "$label"
    return 0
  fi
  require_repo
  if [[ "$kind" == "issue" ]]; then
    gh issue edit "$number" --repo "$REPO" --add-label "$label" >/dev/null
  else
    gh pr edit "$number" --repo "$REPO" --add-label "$label" >/dev/null
  fi
}

remove_label() {
  local kind="$1"
  local number="$2"
  local label="$3"
  if [[ "$DRY_RUN" == "1" ]]; then
    printf 'REMOVE %s %s %s\n' "$kind" "$number" "$label"
    return 0
  fi
  require_repo
  if [[ "$kind" == "issue" ]]; then
    gh issue edit "$number" --repo "$REPO" --remove-label "$label" >/dev/null
  else
    gh pr edit "$number" --repo "$REPO" --remove-label "$label" >/dev/null
  fi
}

post_comment() {
  local kind="$1"
  local number="$2"
  local comment_kind="$3"
  local marker body
  marker="$(comment_marker "$comment_kind")"
  if [[ "$DRY_RUN" == "1" ]]; then
    printf 'COMMENT %s %s %s\n' "$kind" "$number" "$comment_kind"
    return 0
  fi
  if comment_exists "$number" "$marker"; then
    echo "Comentário ${comment_kind} já existe em ${kind} #${number}."
    return 0
  fi
  body="$(comment_body "$comment_kind")"
  require_repo
  if [[ "$kind" == "issue" ]]; then
    gh issue comment "$number" --repo "$REPO" --body "$body" >/dev/null
  else
    gh pr comment "$number" --repo "$REPO" --body "$body" >/dev/null
  fi
}

apply_plan() {
  local number="$1"
  shift
  local line verb rest
  while IFS= read -r line; do
    [[ -z "$line" ]] && continue
    verb="${line%% *}"
    rest="${line#* }"
    case "$verb" in
      ADD) add_label issue "$number" "$rest" ;;
      REMOVE) remove_label issue "$number" "$rest" ;;
      COMMENT) post_comment issue "$number" "$rest" ;;
      *) die "Ação desconhecida: ${line}" ;;
    esac
  done < <(plan_issue_actions "$@")
}

should_warn_missing_ref() {
  local classification="$1"
  case "$classification" in
    spec|ux|code) return 0 ;;
    *) return 1 ;;
  esac
}

handle_pr_like() {
  local event="$1"
  local action="$2"
  local merged="$3"
  local body="$4"
  local pr="$5"
  local tsv classification risk numbers number
  local -a labels

  tsv="$(load_files_tsv "$pr")"
  classification="$(printf '%s' "$tsv" | tsv_filenames | classify_files)"
  risk="$(printf '%s' "$tsv" | is_high_risk "$classification")"
  numbers="$(extract_issue_numbers "$body")"

  if [[ -z "$numbers" ]]; then
    if should_warn_missing_ref "$classification"; then
      post_comment pr "$pr" missing-ref
    fi
  else
    while IFS= read -r number; do
      [[ -z "$number" ]] && continue
      labels=()
      while IFS= read -r label_line; do
        [[ -z "$label_line" ]] && continue
        labels+=("$label_line")
      done < <(load_issue_labels "$number")
      apply_plan "$number" "$event" "$action" "$merged" "$classification" "$risk" "" "" "${labels[@]+"${labels[@]}"}"
    done <<<"$numbers"
  fi

  if [[ "$risk" == "yes" ]]; then
    if ! pr_has_label high-risk "$pr"; then
      add_label pr "$pr" high-risk
    fi
  fi
}

handle_pull_request() {
  local action merged body pr
  action="$(jq -r '.action // ""' "$EVENT_PATH")"
  merged="$(jq -r '.pull_request.merged // false' "$EVENT_PATH")"
  body="$(jq -r '.pull_request.body // ""' "$EVENT_PATH")"
  pr="$(jq -r '.pull_request.number' "$EVENT_PATH")"
  handle_pr_like pull_request "$action" "$merged" "$body" "$pr"
}

handle_pull_request_review() {
  local action merged body pr
  action="$(jq -r '.action // ""' "$EVENT_PATH")"
  [[ "$action" == "submitted" ]] || return 0
  merged="$(jq -r '.pull_request.merged // false' "$EVENT_PATH")"
  body="$(jq -r '.pull_request.body // ""' "$EVENT_PATH")"
  pr="$(jq -r '.pull_request.number' "$EVENT_PATH")"
  handle_pr_like pull_request_review "$action" "$merged" "$body" "$pr"
}

handle_issue_comment() {
  local login body commands is_pr number pr_body numbers
  local -a labels
  login="$(jq -r '.comment.user.login // ""' "$EVENT_PATH")"
  [[ "$login" == "github-actions[bot]" ]] && return 0
  body="$(jq -r '.comment.body // ""' "$EVENT_PATH")"
  commands="$(printf '%s\n' "$body" | parse_label_commands)"
  [[ -z "$commands" ]] && return 0

  is_pr="$(jq -r '.issue.pull_request.url // ""' "$EVENT_PATH")"
  if [[ -z "$is_pr" ]]; then
    number="$(jq -r '.issue.number' "$EVENT_PATH")"
    labels=()
    while IFS= read -r label_line; do
      [[ -z "$label_line" ]] && continue
      labels+=("$label_line")
    done < <(load_issue_labels "$number")
    apply_plan "$number" issue_comment created false none no "" "$commands" "${labels[@]+"${labels[@]}"}"
    return 0
  fi

  pr_body="$(jq -r '.issue.body // ""' "$EVENT_PATH")"
  numbers="$(extract_issue_numbers "$pr_body")"
  if [[ -z "$numbers" ]]; then
    number="$(jq -r '.issue.number' "$EVENT_PATH")"
    post_comment pr "$number" missing-ref
    return 0
  fi
  while IFS= read -r number; do
    [[ -z "$number" ]] && continue
    labels=()
    while IFS= read -r label_line; do
      [[ -z "$label_line" ]] && continue
      labels+=("$label_line")
    done < <(load_issue_labels "$number")
    apply_plan "$number" issue_comment created false none no "" "$commands" "${labels[@]+"${labels[@]}"}"
  done <<<"$numbers"
}

handle_issues() {
  local action is_pr number added
  local -a labels
  action="$(jq -r '.action // ""' "$EVENT_PATH")"
  [[ "$action" == "labeled" ]] || return 0
  is_pr="$(jq -r '.issue.pull_request.url // ""' "$EVENT_PATH")"
  [[ -z "$is_pr" ]] || return 0
  number="$(jq -r '.issue.number' "$EVENT_PATH")"
  added="$(jq -r '.label.name // ""' "$EVENT_PATH")"
  labels=()
  while IFS= read -r label_line; do
    [[ -z "$label_line" ]] && continue
    labels+=("$label_line")
  done < <(load_issue_labels "$number")
  apply_plan "$number" issues labeled false none no "$added" "" "${labels[@]+"${labels[@]}"}"
}

main() {
  [[ -n "$EVENT_NAME" ]] || die "GITHUB_EVENT_NAME vazio."
  [[ -n "$EVENT_PATH" && -f "$EVENT_PATH" ]] || die "Arquivo de evento ausente."
  case "$EVENT_NAME" in
    pull_request) handle_pull_request ;;
    pull_request_review) handle_pull_request_review ;;
    issue_comment) handle_issue_comment ;;
    issues) handle_issues ;;
    *) echo "Evento ignorado: ${EVENT_NAME}" ;;
  esac
}

main "$@"

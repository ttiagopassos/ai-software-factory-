#!/usr/bin/env bash
# Cria ou atualiza um único comentário de preview no pull request.
# Uso: upsert-pr-comment.sh <número-do-pr> <arquivo-com-o-texto>
# O texto precisa conter o marcador <!-- vitrine-preview -->.
set -euo pipefail

if [ "$#" -ne 2 ]; then
  echo "Uso: upsert-pr-comment.sh <pr> <arquivo>" >&2
  exit 1
fi

pr="$1"
body_file="$2"
marker="<!-- vitrine-preview -->"

if ! grep -q -F "$marker" "$body_file"; then
  echo "O texto do comentário precisa conter o marcador $marker" >&2
  exit 1
fi

comment_id="$(
  gh api --paginate "repos/${GITHUB_REPOSITORY}/issues/${pr}/comments" \
    --jq ".[] | select(.body | contains(\"${marker}\")) | .id" \
    | head -n 1
)"

payload="$(jq -n --rawfile body "$body_file" '{body:$body}')"

if [ -n "$comment_id" ]; then
  echo "$payload" | gh api --method PATCH "repos/${GITHUB_REPOSITORY}/issues/comments/${comment_id}" --input - >/dev/null
else
  echo "$payload" | gh api --method POST "repos/${GITHUB_REPOSITORY}/issues/${pr}/comments" --input - >/dev/null
fi

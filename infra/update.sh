#!/bin/sh
# Deploys the newest main on the demo server (docs/van-hanh.md 5). Run as `deploy` on the VPS,
# after the CI run of the merge commit is green (that run pushes the backend image to GHCR).
set -eu
cd "$(dirname "$0")"
dc() { docker compose -f docker-compose.prod.yml --env-file .env.prod "$@"; }

git -C .. pull --ff-only
echo "code: $(git -C .. log --oneline -1)"
dc pull --quiet backend migrate
# Recreates what changed; `migrate` runs again first (already-applied migrations are skipped).
dc up -d --remove-orphans

printf 'waiting for backend'
i=0
until [ "$(docker inspect -f '{{.State.Health.Status}}' nezfocus-backend-1)" = healthy ]; do
  i=$((i + 1))
  if [ "$i" -gt 40 ]; then
    echo; echo "backend not healthy after 2 min: dc logs --tail=100 backend migrate" >&2
    exit 1
  fi
  printf .; sleep 3
done
echo " ok"
# 35GB disk: drop the images the new ones replaced.
docker image prune -f >/dev/null
dc ps --format 'table {{.Service}}\t{{.Status}}'

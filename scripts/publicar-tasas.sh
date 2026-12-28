#!/usr/bin/env bash
# Guarda la copia de las tasas en la rama "datos". Lo ejecuta GitHub Actions: cambia
# de rama y descarta los cambios locales, así que no se debe usar en el equipo.
set -euo pipefail

if [ "${GITHUB_ACTIONS:-}" != "true" ]; then
  echo "Este script solo se ejecuta en GitHub Actions" >&2
  exit 1
fi

copia=$(mktemp)
cp src/services/tasasGuardadas.json "$copia"
git checkout -- .

if git fetch --depth=1 origin datos; then
  git switch -C datos FETCH_HEAD
else
  git switch --orphan datos
fi

cp "$copia" tasas.json
git add tasas.json
if git diff --cached --quiet; then
  echo "Las tasas no han cambiado"
  exit 0
fi

git -c user.name="github-actions[bot]" \
  -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
  commit -m "datos: actualizar las tasas"
git push origin datos

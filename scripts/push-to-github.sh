#!/usr/bin/env bash
# push-to-github.sh — envia o código atual do Conversor de Medidas para o GitHub.
#
# Este agente não tem acesso de rede/git, então o push é feito por este script,
# rodado localmente na pasta do projeto.
#
# Uso:
#   ./scripts/push-to-github.sh https://github.com/SEU-USUARIO/SEU-REPO.git
#   GITHUB_REPO_URL=https://github.com/SEU-USUARIO/SEU-REPO.git ./scripts/push-to-github.sh
#
# O que ele faz:
#   1. Garante que a pasta é um repositório git (cria o commit inicial se preciso);
#   2. Configura o remote "origin" com a URL informada (cria ou corrige);
#   3. Envia a branch atual com -u (fica como upstream para os próximos pushes).
#
# Não altera nenhum arquivo do projeto: só sincroniza o estado já commitado.

set -euo pipefail

REPO_URL="${1:-${GITHUB_REPO_URL:-}}"
BRANCH="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo main)"

if [ -z "$REPO_URL" ]; then
  echo "Erro: informe a URL do repositório." >&2
  echo "  ./scripts/push-to-github.sh https://github.com/SEU-USUARIO/SEU-REPO.git" >&2
  exit 1
fi

# 1. Repositório local (o projeto vem da plataforma sem .git)
if ! git rev-parse --git-dir >/dev/null 2>&1; then
  echo "→ Sem .git: inicializando repositório..."
  git init -b main
  BRANCH=main
  if [ -z "$(git status --porcelain | grep -v '^?? dist/' || true)" ]; then
    echo "→ Nada commitado ainda: criando o commit inicial..."
    git add -A
    git commit -m "v0.0.17 — Conversor de Medidas (build single-file + README)"
  fi
fi

# 2. Remote origin (cria ou atualiza sem duplicar)
if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
  echo "→ Remote 'origin' atualizado: $REPO_URL"
else
  git remote add origin "$REPO_URL"
  echo "→ Remote 'origin' criado: $REPO_URL"
fi

# 3. Push da branch atual como upstream
git push -u origin "$BRANCH"
echo "✓ Push concluído: $BRANCH → $REPO_URL"

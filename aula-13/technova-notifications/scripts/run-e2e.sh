#!/bin/bash
# scripts/run-e2e.sh (executar a partir de technova-notifications/)

echo "=== Iniciando serviços ==="
docker compose up -d --build --wait

echo "=== Verificando health checks ==="
curl -f http://localhost:3000/health || { docker compose down; exit 1; }
curl -f http://localhost:3001/health || { docker compose down; exit 1; }

echo "=== Rodando testes E2E ==="
API_URL=http://localhost:3000 \
NOTIFICATIONS_URL=http://localhost:3001 \
npm run test:e2e

EXIT_CODE=$?

echo "=== Parando serviços ==="
docker compose down

exit $EXIT_CODE
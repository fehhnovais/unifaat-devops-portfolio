# technova-notifications

Microserviço de notificações da TechNova (Node.js + Express).

## Rotas

- `GET /health`: status do serviço
- `POST /notifications/send`: registra notificação (`orderId`, `customerEmail`, `type`, `message`)
- `GET /notifications`: lista todas
- `GET /notifications/:orderId`: lista as de um pedido

## Comandos

```bash
npm install
npm start          # porta 3001
npm run lint
npm test           # jest com cobertura mínima de 80%
npm run test:e2e   # exige api (3000) e notifications (3001) no ar
bash scripts/run-e2e.sh   # sobe o docker compose, roda o E2E e derruba
```

## Docker

```bash
docker build --target production -t technova-notifications:local .
docker run -d -p 3001:3001 --name notif-test technova-notifications:local
curl http://localhost:3001/health
```

O estado das notificações fica em memória (reinicia junto com o processo).
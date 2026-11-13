const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

// Versão exposta pelo /health. O pipeline CD injeta a tag da imagem (sha-XXXXXXX),
// o que permite confirmar no health check qual versão está de fato rodando.
const APP_VERSION = process.env.APP_VERSION || 'dev';

app.use(express.json());

// Base em memória (pedidos da TechNova)
const orders = [
  { id: 1, cliente: 'Ana Souza', total: 250.0, status: 'pago' },
  { id: 2, cliente: 'Bruno Lima', total: 99.9, status: 'pendente' },
  { id: 3, cliente: 'Carla Dias', total: 1540.5, status: 'enviado' }
];

// Health check usado pelo HEALTHCHECK do Docker e pelo deploy
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    version: APP_VERSION,
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.get('/', (req, res) => {
  res.status(200).json({
    servico: 'TechNova API - Aula 10 (GitOps + CD)',
    aluno: 'FERNANDA ROSA NOVAIS TAVARES',
    ra: '4025109',
    versao: APP_VERSION,
    endpoints: ['/health', '/api/orders', '/api/orders/:id']
  });
});

app.get('/api/orders', (req, res) => {
  res.status(200).json(orders);
});

app.get('/api/orders/:id', (req, res) => {
  const id = Number(req.params.id);
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return res.status(404).json({ erro: 'Pedido não encontrado' });
  }

  return res.status(200).json(order);
});

app.post('/api/orders', (req, res) => {
  const { cliente, total } = req.body || {};

  if (!cliente || typeof total !== 'number') {
    return res.status(400).json({ erro: 'cliente e total (number) são obrigatórios' });
  }

  const novo = {
    id: orders.length + 1,
    cliente,
    total,
    status: 'pendente'
  };
  orders.push(novo);

  return res.status(201).json(novo);
});

// Só sobe o servidor quando executado diretamente (não durante os testes)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`TechNova API rodando na porta ${PORT} (versão ${APP_VERSION})`);
  });
}

module.exports = app;

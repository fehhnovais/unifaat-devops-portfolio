const express = require('express');
const axios = require('axios');
const router = express.Router();

const NOTIFICATIONS_URL = process.env.NOTIFICATIONS_URL || 'http://localhost:3001';

// Ao criar um pedido, dispara notificação
router.post('/', async (req, res) => {
  const { product, quantity, customerEmail } = req.body;

  // Criar o pedido
  const order = {
    id: `order-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    product,
    quantity,
    customerEmail,
    status: 'created',
    createdAt: new Date().toISOString()
  };

  // Disparar notificação para o serviço de notificações
  try {
    await axios.post(`${NOTIFICATIONS_URL}/notifications/send`, {
      orderId: order.id,
      customerEmail: customerEmail || 'cliente@technova.com',
      type: 'order_created',
      message: `Pedido ${order.id} criado: ${quantity}x ${product}`
    });
    order.notificationSent = true;
    console.log(`[ORDER] Notificação enviada para pedido ${order.id}`);
  } catch (error) {
    order.notificationSent = false;
    console.error(`[ORDER] Falha ao enviar notificação: ${error.message}`);
    // Não falha o pedido por causa da notificação (resiliência)
  }

  res.status(201).json(order);
});

module.exports = router;
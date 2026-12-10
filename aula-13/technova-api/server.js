const express = require('express');
const cors = require('cors');
const ordersRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'technova-api',
    timestamp: new Date().toISOString()
  });
});

app.use('/orders', ordersRoutes);

app.listen(PORT, () => {
  console.log(`[technova-api] Rodando na porta ${PORT}`);
});
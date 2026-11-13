const request = require('supertest');
const app = require('../server');

describe('GET /health', () => {
  it('retorna 200 com status ok e a versão', async () => {
    const res = await request(app).get('/health');

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body).toHaveProperty('version');
    expect(res.body).toHaveProperty('uptime');
  });
});

describe('GET /', () => {
  it('identifica o serviço e o aluno', async () => {
    const res = await request(app).get('/');

    expect(res.statusCode).toBe(200);
    expect(res.body.ra).toBe('4025109');
    expect(res.body.endpoints).toContain('/health');
  });
});

describe('GET /api/orders', () => {
  it('lista os pedidos', async () => {
    const res = await request(app).get('/api/orders');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(3);
  });
});

describe('GET /api/orders/:id', () => {
  it('retorna o pedido existente', async () => {
    const res = await request(app).get('/api/orders/1');

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(1);
  });

  it('retorna 404 para pedido inexistente', async () => {
    const res = await request(app).get('/api/orders/999');

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('erro');
  });
});

describe('POST /api/orders', () => {
  it('cria um pedido válido', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ cliente: 'Diego Reis', total: 300 });

    expect(res.statusCode).toBe(201);
    expect(res.body.cliente).toBe('Diego Reis');
    expect(res.body.status).toBe('pendente');
  });

  it('rejeita pedido sem cliente', async () => {
    const res = await request(app).post('/api/orders').send({ total: 10 });

    expect(res.statusCode).toBe(400);
  });

  it('rejeita total que não é número', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ cliente: 'Eva', total: 'dez' });

    expect(res.statusCode).toBe(400);
  });
});

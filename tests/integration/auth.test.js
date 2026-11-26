import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createRequire } from 'module';
import { validAdmin, invalidAdmin, sampleProducts } from '../fixtures/users.js';

const require = createRequire(import.meta.url);
const productModelPath = require.resolve('../../models/productModel.js');
const orderModelPath = require.resolve('../../models/orderModel.js');

vi.doMock(productModelPath, () => ({
  count: vi.fn().mockResolvedValue(sampleProducts.length),
  findAll: vi.fn().mockResolvedValue(sampleProducts),
  findByPk: vi.fn().mockResolvedValue(sampleProducts[0]),
  bulkCreate: vi.fn().mockResolvedValue(sampleProducts)
}));

vi.doMock(orderModelPath, () => ({
  findAll: vi.fn().mockResolvedValue([]),
  create: vi.fn().mockResolvedValue({ id: 1 })
}));

const app = require('../../app.js');

describe('Integration Test - auth.test.js', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GET /login menampilkan halaman login (200)', async () => {
    const res = await request(app).get('/login');
    expect(res.status).toBe(200);
  });

  it('POST /login dengan kredensial valid mengarahkan ke / (302)', async () => {
    const res = await request(app)
      .post('/login')
      .type('form')
      .send(validAdmin);

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/');
  });

  it('POST /login dengan password salah menampilkan pesan error (200)', async () => {
    const res = await request(app)
      .post('/login')
      .type('form')
      .send(invalidAdmin);

    expect(res.status).toBe(200);
    expect(res.text).toContain('Username atau Password salah!');
  });
});
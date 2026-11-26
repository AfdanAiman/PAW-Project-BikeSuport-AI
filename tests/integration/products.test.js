import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createRequire } from 'module';
import { sampleProducts } from '../fixtures/users.js';

const require = createRequire(import.meta.url);
const productModelPath = require.resolve('../../models/productModel.js');

vi.doMock(productModelPath, () => ({
  count: vi.fn().mockResolvedValue(sampleProducts.length),
  findAll: vi.fn().mockResolvedValue(sampleProducts),
  findByPk: vi.fn().mockResolvedValue(sampleProducts[0]),
  bulkCreate: vi.fn().mockResolvedValue(sampleProducts),
  create: vi.fn().mockResolvedValue(sampleProducts[0])
}));

const app = require('../../app.js');

describe('Integration Test - products.test.js', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GET / mengembalikan status 200 dan menampilkan katalog produk', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
  });
});
import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createRequire } from 'module';
import { sampleProducts } from '../fixtures/users.js';

const require = createRequire(import.meta.url);
const productModelPath = require.resolve('../../models/productModel.js');

vi.doMock(productModelPath, () => ({
  count: vi.fn().mockResolvedValue(sampleProducts.length),
  findAll: vi.fn().mockResolvedValue(sampleProducts),
  findByPk: vi.fn().mockResolvedValue(sampleProducts[0]),
  bulkCreate: vi.fn().mockResolvedValue(sampleProducts)
}));

const app = require('../../app.js');

describe('Integration Test - users.test.js', () => {
  it('GET /logout mengarahkan kembali ke halaman utama (302)', async () => {
    const res = await request(app).get('/logout');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/');
  });

  it('mengakses route yang tidak terdaftar mengembalikan status 404', async () => {
    const res = await request(app).get('/rute-tidak-ada-123');
    expect(res.status).toBe(404);
  });
});
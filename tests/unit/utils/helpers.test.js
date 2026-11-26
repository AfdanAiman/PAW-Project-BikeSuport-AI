import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { formatRupiah } = require('../../../utils/helpers.js');

describe('Unit Test - utils/helpers.js', () => {
  it('memformat angka ke format mata uang Rupiah', () => {
    expect(formatRupiah(75000)).toContain('75.000');
  });

  it('menangani nilai 0 atau null dengan aman', () => {
    expect(formatRupiah(0)).toContain('0');
    expect(formatRupiah(null)).toContain('0');
  });
});
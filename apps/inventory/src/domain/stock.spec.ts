import { describe, expect, it } from 'vitest';
import { InsufficientStockError, Stock } from './stock.js';

describe('Stock', () => {
  it('menolak reservasi melebihi stok', () => {
    const stock = new Stock(2);
    expect(() => stock.reserve(3)).toThrow(InsufficientStockError);
  });

  it('mengurangi stok tersedia saat reservasi berhasil', () => {
    const stock = new Stock(5);
    stock.reserve(3);
    expect(stock.available).toBe(2);
  });
});

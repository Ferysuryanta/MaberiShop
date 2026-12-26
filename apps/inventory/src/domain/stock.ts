export class InsufficientStockError extends Error {}

export class Stock {
  private reserved = 0;

  constructor(private readonly onHand: number) {}

  get available(): number {
    return this.onHand - this.reserved;
  }

  reserve(quantity: number): void {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new RangeError('Jumlah harus bilangan bulat positif');
    }
    if (quantity > this.available) throw new InsufficientStockError();
    this.reserved += quantity;
  }
}

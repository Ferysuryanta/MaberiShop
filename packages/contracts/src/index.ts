export interface Message<T> {
  eventId: string;
  type: string;
  version: number;
  occurredAt: string;
  correlationId: string;
  data: T;
}

export interface ReserveStock {
  orderId: string;
  items: { productId: string; quantity: number }[];
}

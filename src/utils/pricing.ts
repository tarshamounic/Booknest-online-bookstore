export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 79;
export const TAX_RATE = 0.05;

export interface CartTotals {
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  itemCount: number;
  amountUntilFreeShipping: number;
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateCartTotals(
  items: Array<{ unitPrice: number; quantity: number }>
): CartTotals {
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const shippingFee =
    itemCount === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const taxAmount = roundMoney(subtotal * TAX_RATE);
  const totalAmount = roundMoney(subtotal + shippingFee + taxAmount);
  const amountUntilFreeShipping =
    itemCount === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : roundMoney(FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    subtotal,
    shippingFee,
    taxAmount,
    totalAmount,
    itemCount,
    amountUntilFreeShipping,
  };
}

export function formatCurrency(value: number): string {
  const isWhole = Math.abs(value - Math.round(value)) < 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `BN-${year}-${num}`;
}

export function generateTrackingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 8; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `TRK-${suffix}`;
}

export function formatEstimatedDelivery(): string {
  const d = new Date();
  d.setDate(d.getDate() + 5);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

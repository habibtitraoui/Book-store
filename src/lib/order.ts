import { randomToken } from './crypto';
import { ORDER_STATUS, type OrderStatus } from './format';

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  return `AF-${year}-${randomToken(3).toUpperCase().slice(0, 6)}`;
}

const STATUS_FLOW: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export function canTransitionStatus(from: string, to: string): boolean {
  if (from === to) return true;
  if (to === 'CANCELLED') return from !== 'DELIVERED' && from !== 'CANCELLED';
  const i = STATUS_FLOW.indexOf(from as OrderStatus);
  const j = STATUS_FLOW.indexOf(to as OrderStatus);
  if (i === -1 || j === -1) return false;
  return Math.abs(j - i) <= 1;
}

export function statusLabel(status: string): string {
  return ORDER_STATUS[status as OrderStatus] ?? status;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface OrderDetails {
  orderId: string;
  items: OrderItem[];
  customerName: string;
  phone: string;
  address: string;
  placedAt: string;
}

const KEY_PREFIX = 'order_';

export function saveOrderDetails(details: OrderDetails): void {
  try {
    localStorage.setItem(`${KEY_PREFIX}${details.orderId}`, JSON.stringify(details));
  } catch {
    // localStorage not available, silently fail
  }
}

export function getOrderDetails(orderId: string): OrderDetails | null {
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}${orderId}`);
    if (!raw) return null;
    return JSON.parse(raw) as OrderDetails;
  } catch {
    return null;
  }
}

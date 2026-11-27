import type { OrderAddress, OrderPaymentMethod, OrderPaymentStatus, OrderStatus } from "@/types/orders";

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const orderPaymentStatusLabels: Record<OrderPaymentStatus, string> = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

export const orderPaymentMethodLabels: Record<OrderPaymentMethod, string> = {
  bank_transfer: "Bank transfer",
  upi: "UPI",
  card: "Card",
};

export function orderReference(id: string) {
  return `ORD-${id.slice(-4)}`;
}

export function formatOrderAddress(address: OrderAddress) {
  return [
    address.recipient,
    address.line1,
    address.line2,
    `${address.city}, ${address.state} ${address.postalCode}`,
    address.country,
    address.phone,
  ].filter(Boolean).join("\n");
}

import type { CustomerRecord } from "@/types/records";

export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
export type OrderPaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type OrderPaymentMethod = "bank_transfer" | "upi" | "card";

export interface OrderAddress {
  recipient: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string | null;
}

export interface OrderItemRecord {
  id: string;
  productId: string;
  name: string;
  sku: string | null;
  categoryName: string;
  productTypeName: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
}

// Frontend sample model: there is no order API or database schema yet.
export interface OrderRecord {
  id: string;
  customer: CustomerRecord;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  paymentMethod: OrderPaymentMethod;
  paymentReference: string | null;
  amountPaid: string;
  refundedAmount: string;
  items: OrderItemRecord[];
  currency: "INR";
  subtotal: string;
  discountAmount: string;
  shippingAmount: string;
  taxAmount: string;
  totalAmount: string;
  shippingAddress: OrderAddress;
  billingAddress: OrderAddress;
  shippingCarrier: string | null;
  trackingNumber: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

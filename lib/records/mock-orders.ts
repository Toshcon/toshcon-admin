import { mockCustomers, mockProducts } from "@/lib/records/mock-data";
import type { OrderAddress, OrderPaymentMethod, OrderPaymentStatus, OrderRecord, OrderStatus } from "@/types/orders";

const statuses: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const methods: OrderPaymentMethod[] = ["bank_transfer", "upi", "card"];
const locations = [
  { city: "Ahmedabad", state: "Gujarat", postalCode: "380001" },
  { city: "Mumbai", state: "Maharashtra", postalCode: "400001" },
  { city: "Bengaluru", state: "Karnataka", postalCode: "560001" },
  { city: "Pune", state: "Maharashtra", postalCode: "411001" },
  { city: "Chennai", state: "Tamil Nadu", postalCode: "600001" },
  { city: "Jaipur", state: "Rajasthan", postalCode: "302001" },
];

function money(paise: number) {
  return (paise / 100).toFixed(2);
}

export const mockOrders: OrderRecord[] = Array.from({ length: 24 }, (_, index) => {
  const customer = mockCustomers[index % mockCustomers.length];
  const status = statuses[index % statuses.length];
  const paymentStatus: OrderPaymentStatus = status === "cancelled" ? "refunded" : status === "pending" ? (index % 12 === 6 ? "failed" : "pending") : "paid";
  const items = Array.from({ length: 1 + (index % 4) }, (_, itemIndex) => {
    const product = mockProducts[(index + itemIndex * 3) % mockProducts.length];
    const unitPrice = product.prices.find((price) => price.userType === customer.userType)!.price;
    const quantity = 1 + ((index + itemIndex) % 4);
    return {
      id: `00000008-0000-4000-8000-${String(index * 4 + itemIndex + 1).padStart(12, "0")}`,
      productId: product.id,
      name: product.name,
      sku: product.sku,
      categoryName: product.categoryName,
      productTypeName: product.productTypeName,
      quantity,
      unitPrice,
      lineTotal: money(Math.round(Number(unitPrice) * 100) * quantity),
    };
  });

  // Calculate in integer paise; these are illustrative sample charges only.
  const subtotal = items.reduce((sum, item) => sum + Math.round(Number(item.lineTotal) * 100), 0);
  const discountAmount = index % 5 === 0 ? Math.round(subtotal * 0.05) : 0;
  const shippingAmount = subtotal - discountAmount >= 3000000 ? 0 : 50000;
  const taxAmount = Math.round((subtotal - discountAmount) * 0.18);
  const totalAmount = money(subtotal - discountAmount + shippingAmount + taxAmount);
  const shippingAddress: OrderAddress = {
    recipient: customer.name,
    line1: `Plot ${index + 10}, Sample Industrial Estate`,
    line2: index % 2 === 0 ? "Service Road" : null,
    ...locations[index % locations.length],
    country: "India",
    phone: customer.phone,
  };
  const billingAddress: OrderAddress = {
    ...shippingAddress,
    line1: index % 3 === 0 ? `Office ${index + 1}, Sample Business Park` : shippingAddress.line1,
  };
  const created = new Date(customer.createdAt);
  created.setUTCHours(13, 0, index, 0);
  const hasShipment = status === "shipped" || status === "delivered";

  return {
    id: `00000007-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
    customer: { ...customer },
    status,
    paymentStatus,
    paymentMethod: methods[index % methods.length],
    paymentReference: paymentStatus === "paid" || paymentStatus === "refunded" ? `DEMO-TXN-${index + 1001}` : null,
    amountPaid: paymentStatus === "paid" || paymentStatus === "refunded" ? totalAmount : "0.00",
    refundedAmount: paymentStatus === "refunded" ? totalAmount : "0.00",
    items,
    currency: "INR",
    subtotal: money(subtotal),
    discountAmount: money(discountAmount),
    shippingAmount: money(shippingAmount),
    taxAmount: money(taxAmount),
    totalAmount,
    shippingAddress,
    billingAddress,
    shippingCarrier: hasShipment ? "Sample courier" : null,
    trackingNumber: hasShipment ? `DEMO-AWB-${index + 1001}` : null,
    notes: status === "cancelled" ? "Cancelled at the customer's request." : index % 4 === 0 ? "Please confirm availability before dispatch." : null,
    createdAt: created.toISOString(),
    updatedAt: "2026-11-27T14:00:00.000Z",
  };
});

"use client";

import { RecordDetails, RecordFields } from "@/components/records/record-details";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { customerTypeLabels, formatPrice, formatRecordDate } from "@/lib/records/format";
import { formatOrderAddress, orderPaymentMethodLabels, orderPaymentStatusLabels, orderReference, orderStatusLabels } from "@/lib/records/order-format";
import type { OrderRecord } from "@/types/orders";

export function OrderDetails({ order }: { order: OrderRecord }) {
  const customer = order.customer;
  const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const totals = [
    { label: "Subtotal", amount: order.subtotal },
    { label: "Discount", amount: order.discountAmount, subtract: true },
    { label: "Shipping", amount: order.shippingAmount },
    { label: "Tax", amount: order.taxAmount },
  ];

  return (
    <RecordDetails
      title={`Order ${orderReference(order.id)}`}
      description={`${customer.name} · ${order.items.length} ${order.items.length === 1 ? "product" : "products"} · ${formatPrice(order.totalAmount)}`}
      triggerLabel={`View order ${orderReference(order.id)}`}
    >
      <section className="space-y-3" aria-label="Order summary">
        <h3 className="font-medium">Order summary</h3>
        <RecordFields fields={[
          { label: "Order ID", value: order.id, wide: true },
          { label: "Order status", value: orderStatusLabels[order.status] },
          { label: "Payment status", value: orderPaymentStatusLabels[order.paymentStatus] },
          { label: "Placed", value: formatRecordDate(order.createdAt) },
          { label: "Updated", value: formatRecordDate(order.updatedAt) },
          { label: "Notes", value: order.notes, wide: true },
        ]} />
      </section>

      <section className="space-y-3 border-t pt-4" aria-label="Customer information">
        <h3 className="font-medium">Customer information</h3>
        <RecordFields fields={[
          { label: "Customer ID", value: customer.id, wide: true },
          { label: "Name", value: customer.name },
          { label: "Email", value: customer.email },
          { label: "Phone", value: customer.phone },
          { label: "Company", value: customer.companyName },
          { label: "Customer type", value: customerTypeLabels[customer.userType] },
          { label: "Other customer type", value: customer.otherUserType },
          { label: "Verification", value: customer.isVerified ? "Verified" : "Pending" },
          { label: "Account status", value: customer.isActive ? "Active" : "Inactive" },
          { label: "Loyalty points", value: customer.totalLoyaltyPoints.toLocaleString("en-IN") },
        ]} />
      </section>

      <section className="min-w-0 space-y-3 border-t pt-4" aria-label="Order items">
        <h3 className="font-medium">Order items ({totalQuantity} units)</h3>
        <Table>
          <TableCaption className="sr-only">Order products, quantities, unit prices, and line totals in INR</TableCaption>
          <TableHeader>
            <TableRow><TableHead>Product</TableHead><TableHead className="text-right">Qty</TableHead><TableHead className="text-right">Unit price</TableHead><TableHead className="text-right">Amount</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {order.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="min-w-40 whitespace-normal">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.sku ?? "No SKU"}</p>
                  <p className="text-xs text-muted-foreground">{item.categoryName} / {item.productTypeName}</p>
                </TableCell>
                <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                <TableCell className="text-right tabular-nums">{formatPrice(item.unitPrice)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatPrice(item.lineTotal)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <dl className="ml-auto max-w-xs space-y-2 border-t pt-3 text-sm">
          {totals.map((entry) => (
            <div key={entry.label} className="flex justify-between gap-4"><dt className="text-muted-foreground">{entry.label}</dt><dd className="tabular-nums">{entry.subtract && Number(entry.amount) > 0 ? "−" : ""}{formatPrice(entry.amount)}</dd></div>
          ))}
          <div className="flex justify-between gap-4 border-t pt-2 font-semibold"><dt>Order total (INR)</dt><dd className="tabular-nums">{formatPrice(order.totalAmount)}</dd></div>
        </dl>
      </section>

      <section className="space-y-3 border-t pt-4" aria-label="Billing and shipping addresses">
        <h3 className="font-medium">Billing and shipping</h3>
        <RecordFields fields={[
          { label: "Shipping address", value: formatOrderAddress(order.shippingAddress) },
          { label: "Billing address", value: formatOrderAddress(order.billingAddress) },
        ]} />
      </section>

      <section className="space-y-3 border-t pt-4" aria-label="Payment and delivery">
        <h3 className="font-medium">Payment and delivery</h3>
        <RecordFields fields={[
          { label: "Payment method", value: orderPaymentMethodLabels[order.paymentMethod] },
          { label: "Payment reference", value: order.paymentReference },
          { label: "Amount paid", value: formatPrice(order.amountPaid) },
          { label: "Amount refunded", value: formatPrice(order.refundedAmount) },
          { label: "Shipping carrier", value: order.shippingCarrier ?? "Not dispatched" },
          { label: "Tracking number", value: order.trackingNumber },
        ]} />
      </section>
    </RecordDetails>
  );
}

"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { OrderDetails } from "@/components/orders/order-details";
import { RecordsPageHeader, RecordsTable, type RecordFilter } from "@/components/records/records-table";
import type { RecordTableFeatures } from "@/components/records/table-features";
import { Badge } from "@/components/ui/badge";
import { customerTypeLabels, formatPrice, formatRecordDate } from "@/lib/records/format";
import { mockOrders } from "@/lib/records/mock-orders";
import { orderPaymentMethodLabels, orderPaymentStatusLabels, orderReference, orderStatusLabels } from "@/lib/records/order-format";
import type { OrderRecord } from "@/types/orders";

const column = createColumnHelper<RecordTableFeatures, OrderRecord>();
const columns = column.columns([
  column.accessor("id", {
    header: "Order",
    cell: ({ row }) => <div className="space-y-1"><p className="font-medium">{orderReference(row.original.id)}</p><p className="text-xs text-muted-foreground">{orderPaymentMethodLabels[row.original.paymentMethod]}</p></div>,
  }),
  column.accessor((order) => order.customer.name, {
    id: "customer",
    header: "Customer",
    cell: ({ row }) => <div className="space-y-1"><p className="font-medium">{row.original.customer.name}</p><p className="text-xs text-muted-foreground">{row.original.customer.email}</p></div>,
  }),
  column.accessor((order) => order.items.reduce((sum, item) => sum + item.quantity, 0), {
    id: "items",
    header: "Items",
    sortFn: "basic",
    cell: ({ row, getValue }) => <div className="space-y-1"><p className="tabular-nums">{getValue()} units</p><p className="text-xs text-muted-foreground">{row.original.items.length} {row.original.items.length === 1 ? "product" : "products"}</p></div>,
  }),
  column.accessor("status", {
    header: "Order status",
    cell: ({ getValue }) => <Badge variant={getValue() === "cancelled" ? "destructive" : getValue() === "pending" || getValue() === "delivered" ? "outline" : "default"}>{orderStatusLabels[getValue()]}</Badge>,
  }),
  column.accessor("paymentStatus", {
    header: "Payment",
    cell: ({ getValue }) => <Badge variant={getValue() === "paid" ? "default" : getValue() === "failed" ? "destructive" : "outline"}>{orderPaymentStatusLabels[getValue()]}</Badge>,
  }),
  column.accessor((order) => Number(order.totalAmount), {
    id: "total",
    header: "Total (INR)",
    sortFn: "basic",
    cell: ({ getValue }) => <span className="font-medium tabular-nums">{formatPrice(getValue())}</span>,
  }),
  column.accessor("createdAt", { header: "Placed", cell: ({ getValue }) => formatRecordDate(getValue()) }),
  column.display({ id: "actions", header: "Details", cell: ({ row }) => <OrderDetails order={row.original} /> }),
]);

const filters: RecordFilter<OrderRecord>[] = [
  { id: "status", label: "Order status", allLabel: "All order statuses", options: Object.entries(orderStatusLabels).map(([value, label]) => ({ value, label })), matches: (order, value) => order.status === value },
  { id: "payment", label: "Payment status", allLabel: "All payments", options: Object.entries(orderPaymentStatusLabels).map(([value, label]) => ({ value, label })), matches: (order, value) => order.paymentStatus === value },
  { id: "customerType", label: "Order customer type", allLabel: "All customer types", options: Object.entries(customerTypeLabels).map(([value, label]) => ({ value, label })), matches: (order, value) => order.customer.userType === value },
];

function searchText(order: OrderRecord) {
  const customer = order.customer;
  return [orderReference(order.id), customer.name, customer.email, customer.phone, customer.companyName, customerTypeLabels[customer.userType], order.paymentReference, order.trackingNumber, ...order.items.flatMap((item) => [item.name, item.sku])].join(" ");
}

export function OrdersTable() {
  return (
    <div className="min-w-0 space-y-6">
      <RecordsPageHeader title="Orders" description="Browse customer orders, purchased products, payment status, and delivery information." />
      <RecordsTable data={mockOrders} columns={columns} entityName="orders" searchPlaceholder="Search order, customer, product…" searchText={searchText} filters={filters} />
    </div>
  );
}

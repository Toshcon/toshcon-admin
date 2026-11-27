import type { DashboardCustomerRequest } from "@/types/dashboard";

export function createMockCustomerRequests(seed = 1): DashboardCustomerRequest[] {
  return Array.from({ length: 36 + (seed % 12) }, (_, index) => {
    const statusValue = (index * 7 + seed) % 10;

    return {
      id: `customer-request-${index + 1}`,
      status: statusValue < 4 ? "pending" : statusValue < 9 ? "approved" : "rejected",
    };
  });
}

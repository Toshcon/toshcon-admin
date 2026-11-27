import { format, parseISO, subDays } from "date-fns";
import type {
  CustomerType,
  DashboardEnquiry,
  EnquiryStatus,
} from "@/types/dashboard";

// A fixed reference day and seeded generator keep server/client renders equal.
// These records are illustrative and do not come from the backend or a CRM.
export const MOCK_REFERENCE_DATE = "2026-11-27";

const products = [
  "Digital pH meter",
  "Conductivity meter",
  "pH electrode",
  "ORP controller",
  "Dissolved oxygen meter",
  "Turbidity meter",
  "Online pH controller",
  "Conductivity sensor",
  "pH buffer solution",
  "Dosing controller",
  "Temperature sensor",
  "Flow transmitter",
].map((name, index) => ({ id: `product-${index + 1}`, name }));

export function createMockEnquiries(seed = 1): DashboardEnquiry[] {
  let randomState = seed >>> 0;
  function random() {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
    return randomState / 4294967296;
  }

  const enquiries: DashboardEnquiry[] = [];
  const referenceDate = parseISO(MOCK_REFERENCE_DATE);

  for (let age = 89; age >= 0; age--) {
    const createdAt = format(subDays(referenceDate, age), "yyyy-MM-dd");
    const dailyCount = 5 + Math.floor((89 - age) / 12) + Math.floor(random() * 8);

    for (let index = 0; index < dailyCount; index++) {
      const openProbability = age <= 2 ? 0.92 : age <= 7 ? 0.72 : age <= 14 ? 0.48 : 0.18;
      const statusRoll = random();
      let status: EnquiryStatus;

      if (random() < openProbability) {
        status = statusRoll < 0.4 ? "new" : statusRoll < 0.72 ? "contacted" : "quotation_sent";
      } else {
        status = statusRoll < 0.72 ? "won" : "lost";
      }

      const customerRoll = random();
      const customerType: CustomerType =
        customerRoll < 0.3 ? "normal" :
        customerRoll < 0.6 ? "dealer" :
        customerRoll < 0.77 ? "oem" :
        customerRoll < 0.91 ? "epc" : "other";

      const productIndex = Math.floor(random() * random() * products.length);

      enquiries.push({
        id: `enquiry-${enquiries.length + 1}`,
        createdAt,
        status,
        customerType,
        product: products[productIndex],
      });
    }
  }

  return enquiries;
}

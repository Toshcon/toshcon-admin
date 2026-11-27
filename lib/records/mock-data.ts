import type { CustomerType } from "@/types/dashboard";
import type { CustomerRecord, EnquiryRecord, EnquiryRecordStatus, ProductRecord } from "@/types/records";

function recordId(namespace: number, index: number) {
  return `${String(namespace).padStart(8, "0")}-0000-4000-8000-${String(index + 1).padStart(12, "0")}`;
}

function recordDates(index: number) {
  return {
    createdAt: `2026-11-${String(27 - (index % 24)).padStart(2, "0")}T12:00:00.000Z`,
    updatedAt: "2026-11-27T12:00:00.000Z",
  };
}

const customerTypes: CustomerType[] = ["normal", "dealer", "oem", "epc", "other"];

const productDefinitions = [
  { name: "Digital pH meter", category: "Water analysis", type: "Meters", price: 12500, stock: 24 },
  { name: "Conductivity meter", category: "Water analysis", type: "Meters", price: 14800, stock: 18 },
  { name: "pH electrode", category: "Accessories", type: "Electrodes", price: 2800, stock: 85 },
  { name: "ORP controller", category: "Process control", type: "Controllers", price: 18900, stock: 9 },
  { name: "Dissolved oxygen meter", category: "Water analysis", type: "Meters", price: 24600, stock: 12 },
  { name: "Turbidity meter", category: "Water analysis", type: "Meters", price: 21500, stock: 0 },
  { name: "Online pH controller", category: "Process control", type: "Controllers", price: 16500, stock: 16 },
  { name: "Conductivity sensor", category: "Accessories", type: "Sensors", price: 4200, stock: 40 },
  { name: "pH buffer solution", category: "Accessories", type: "Calibration", price: 650, stock: 120 },
  { name: "Dosing controller", category: "Process control", type: "Controllers", price: 19800, stock: 7 },
  { name: "Temperature sensor", category: "Accessories", type: "Sensors", price: 1800, stock: 63 },
  { name: "Flow transmitter", category: "Process control", type: "Transmitters", price: 27500, stock: 5 },
  { name: "Chlorine analyser", category: "Water analysis", type: "Analysers", price: 42000, stock: 8 },
  { name: "Portable TDS meter", category: "Water analysis", type: "Meters", price: 5400, stock: 32 },
  { name: "ORP electrode", category: "Accessories", type: "Electrodes", price: 3400, stock: 0 },
  { name: "Conductivity transmitter", category: "Process control", type: "Transmitters", price: 22400, stock: 11 },
  { name: "Calibration standard", category: "Accessories", type: "Calibration", price: 900, stock: 75 },
  { name: "Panel pH indicator", category: "Process control", type: "Indicators", price: 8200, stock: 14 },
];

const categoryNames = [...new Set(productDefinitions.map((product) => product.category))];
const typeNames = [...new Set(productDefinitions.map((product) => `${product.category}/${product.type}`))];

export const mockProducts: ProductRecord[] = productDefinitions.map((product, index) => {
  const id = recordId(1, index);
  return {
    id,
    productCategoryId: recordId(2, categoryNames.indexOf(product.category)),
    productTypeId: recordId(3, typeNames.indexOf(`${product.category}/${product.type}`)),
    name: product.name,
    slug: product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    sku: `TSH-${String(index + 1).padStart(4, "0")}`,
    description: `Sample ${product.name.toLowerCase()} for industrial and laboratory applications.`,
    stockQuantity: product.stock,
    bannerImage: null,
    isActive: index !== 13 && index !== 16,
    categoryName: product.category,
    productTypeName: product.type,
    prices: customerTypes.map((userType, priceIndex) => ({
      id: recordId(4, index * 5 + priceIndex),
      productId: id,
      userType,
      price: (product.price * [1, 0.9, 0.85, 0.88, 0.95][priceIndex]).toFixed(2),
      ...recordDates(index),
    })),
    ...recordDates(index),
  };
});

const customerNames = [
  "Aarav Shah", "Priya Mehta", "Rohan Patel", "Neha Rao", "Vikram Desai",
  "Ananya Iyer", "Karan Malhotra", "Isha Nair", "Arjun Kapoor", "Meera Joshi",
  "Rahul Verma", "Sneha Kulkarni", "Aditya Sen", "Pooja Reddy", "Nikhil Jain",
  "Kavya Menon", "Siddharth Das", "Riya Gupta",
];

export const mockCustomers: CustomerRecord[] = customerNames.map((name, index) => ({
  id: recordId(5, index),
  userType: customerTypes[index % customerTypes.length],
  otherUserType: index % 5 === 4 ? ["Consultant", "Research laboratory", "System integrator"][Math.floor(index / 5) % 3] : null,
  name,
  email: `${name.toLowerCase().replaceAll(" ", ".")}@example.com`,
  phone: index === 8 ? null : `+91 90000 ${String(index + 101).padStart(5, "0")}`,
  companyName: index % 5 === 0 ? null : `${["Aqua", "Process", "Industrial", "Precision"][index % 4]} Solutions ${index + 1}`,
  isVerified: index % 4 !== 1,
  totalLoyaltyPoints: index * 125,
  isActive: index !== 7 && index !== 15,
  ...recordDates(index),
}));

const enquiryStatuses: EnquiryRecordStatus[] = ["new", "in_progress", "resolved", "closed"];

export const mockEnquiries: EnquiryRecord[] = Array.from({ length: 24 }, (_, index) => {
  const customer = mockCustomers[index % mockCustomers.length];
  const isGuest = index % 7 === 0;
  const products = index % 9 === 8 ? [] : Array.from({ length: 1 + (index % 4) }, (_, itemIndex) => {
    const product = mockProducts[(index + itemIndex * 3) % mockProducts.length];
    return {
      id: product.id,
      name: product.name,
      sku: product.sku,
      categoryName: product.categoryName,
      productTypeName: product.productTypeName,
    };
  });

  return {
    id: recordId(6, index),
    userId: isGuest ? null : customer.id,
    name: isGuest ? `Visitor ${index + 1}` : customer.name,
    email: isGuest ? `visitor${index + 1}@example.com` : customer.email,
    phone: isGuest ? null : customer.phone,
    companyName: isGuest ? null : customer.companyName,
    subject: products.length ? `Request for ${products.length > 1 ? "product selection" : products[0].name.toLowerCase()}` : "General product consultation",
    message: products.length
      ? `Please share specifications, availability, and a quotation for ${products.map((product) => product.name).join(", ")}. We would also like to know the delivery lead time.`
      : "We need help choosing suitable instruments for a water analysis project. Please advise on the available options.",
    status: enquiryStatuses[index % enquiryStatuses.length],
    products,
    ...recordDates(index),
  };
});

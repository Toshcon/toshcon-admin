import type { CustomerType } from "@/types/dashboard";

interface RecordTimestamps {
  createdAt: string;
  updatedAt: string;
}

export interface ProductPriceRecord extends RecordTimestamps {
  id: string;
  productId: string;
  userType: CustomerType;
  price: string;
}

export interface ProductRecord extends RecordTimestamps {
  id: string;
  productCategoryId: string;
  productTypeId: string;
  name: string;
  slug: string;
  sku: string | null;
  description: string | null;
  stockQuantity: number;
  bannerImage: string | null;
  isActive: boolean;
  categoryName: string;
  productTypeName: string;
  prices: ProductPriceRecord[];
}

export interface CustomerRecord extends RecordTimestamps {
  id: string;
  userType: CustomerType;
  otherUserType: string | null;
  name: string;
  email: string;
  phone: string | null;
  companyName: string | null;
  isVerified: boolean;
  totalLoyaltyPoints: number;
  isActive: boolean;
}

// Matches the current server enum; dashboard trend demo stages are separate.
export type EnquiryRecordStatus = "new" | "in_progress" | "resolved" | "closed";

export type EnquiredProduct = Pick<
  ProductRecord,
  "id" | "name" | "sku" | "categoryName" | "productTypeName"
>;

export interface EnquiryRecord extends RecordTimestamps {
  id: string;
  userId: string | null;
  name: string;
  email: string;
  phone: string | null;
  companyName: string | null;
  subject: string;
  message: string;
  status: EnquiryRecordStatus;
  // UI-only relation for now; no database schema or API changes.
  products: EnquiredProduct[];
}

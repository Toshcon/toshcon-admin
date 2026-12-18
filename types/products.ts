import type { ProductRecord as BaseProductRecord } from "@/types/records";

export interface ProductSpecification {
  key: string;
  value: string;
}

export interface ProductSeo {
  title: string;
  description: string;
  keywords: string;
  metaTags: string;
  metaSchema: string;
}

export interface ProductDetails extends Omit<BaseProductRecord, "prices"> {
  zId: string;
  productGroup: string | null;
  productCode: string | null;
  hsnCode: string | null;
  gstRate: string | null;
  unitPrice: string;
  dealerPrice: string | null;
  specification: ProductSpecification[] | null;
  youtubeUrl: string | null;
}

export type ProductInput = Omit<ProductDetails, "id" | "zId" | "createdAt" | "updatedAt" | "categoryName" | "productTypeName">;
export type ProductCreateInput = ProductInput & { zId: string };

export interface ProductFile {
  id: string;
  name: string;
  key: string;
  mimeType: string;
  size: number;
  displayName: string;
}

export interface ProductDraft {
  product: ProductDetails;
  images: ProductFile[];
  documents: ProductFile[];
}

export interface ProductOptions {
  categories: { id: string; name: string }[];
  types: { id: string; name: string; productCategoryId: string }[];
}

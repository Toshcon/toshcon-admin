import { APIS } from "@/constants/apis";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { serverClient } from "@/lib/axios/clients";
import type { ProductCreateInput, ProductDetails, ProductDraft, ProductOptions } from "@/types/products";

export async function createProduct(input: ProductCreateInput) {
  const { data } = await serverClient.post<ProductDraft>(APIS.server.products.list, input);
  return data;
}

export async function fetchProducts(signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductDetails[]>(APIS.server.products.list, { signal });
  return data;
}

export async function fetchProduct(id: string, signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductDraft>(APIS.server.products.detail(id), { signal });
  return data;
}

export async function fetchProductOptions(signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductOptions>(APIS.server.products.options, { signal });
  return data;
}

export async function saveProductSection(id: string, section: number, draft: ProductDraft) {
  const product = draft.product;
  const body = section === 0 ? {
    name: product.name, slug: product.slug, sku: product.sku,
    description: product.description, stockQuantity: product.stockQuantity,
    productCategoryId: product.productCategoryId, productTypeId: product.productTypeId,
    bannerImage: product.bannerImage, isActive: product.isActive,
    unitPrice: product.unitPrice, dealerPrice: product.dealerPrice, gstRate: product.gstRate,
    productGroup: product.productGroup, productCode: product.productCode, hsnCode: product.hsnCode,
  } : section === 1 ? draft.images : draft.documents;
  const name = (["details", "images", "documents"] as const)[section];
  const { data } = await serverClient.put<ProductDraft>(APIS.server.products.section(id, name), body);
  return data;
}

export function productErrorMessage(error: unknown) {
  return requestErrorMessage(error, "We couldn’t complete your request. Please try again.");
}

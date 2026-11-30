import { requestErrorMessage } from "@/lib/axios/error-message";
import { serverClient } from "@/lib/axios/clients";
import type { ProductCreateInput, ProductDetails, ProductDraft, ProductOptions } from "@/types/products";

const path = "/api/v1/products";

export async function createProduct(input: ProductCreateInput) {
  const { data } = await serverClient.post<ProductDraft>(path, input);
  return data;
}

export async function fetchProducts(signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductDetails[]>(path, { signal });
  return data;
}

export async function fetchProduct(id: string, signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductDraft>(`${path}/${id}`, { signal });
  return data;
}

export async function fetchProductOptions(signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductOptions>(`${path}/options`, { signal });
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
  const name = ["details", "images", "documents"][section];
  const { data } = await serverClient.put<ProductDraft>(`${path}/${id}/${name}`, body);
  return data;
}

export function productErrorMessage(error: unknown) {
  return requestErrorMessage(error, "We couldn’t complete your request. Please try again.");
}

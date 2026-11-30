import { serverClient } from "@/lib/axios/clients";
import type { ProductCategoryCreateInput, ProductCategoryInput, ProductCategoryRecord, ProductTypeInput, ProductTypeRecord } from "@/types/product-classifications";

export async function fetchProductCategories(signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductCategoryRecord[]>("/api/v1/product-categories", { signal });
  return data;
}

export async function createProductCategory(input: ProductCategoryCreateInput) {
  const { data } = await serverClient.post<ProductCategoryRecord>("/api/v1/product-categories", input);
  return data;
}

export async function createProductType(input: ProductTypeInput) {
  const { data } = await serverClient.post<ProductTypeRecord>("/api/v1/product-types", input);
  return data;
}

export async function fetchProductTypes(signal?: AbortSignal, categoryId?: string) {
  const { data } = await serverClient.get<(ProductTypeRecord & { categoryName: string })[]>("/api/v1/product-types", { signal, params: { categoryId } });
  return data;
}

export async function fetchProductCategory(id: string, signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductCategoryRecord>(`/api/v1/product-categories/${id}`, { signal });
  return data;
}

export async function fetchProductType(id: string, signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductTypeRecord>(`/api/v1/product-types/${id}`, { signal });
  return data;
}

export async function updateProductCategory(id: string, input: ProductCategoryInput) {
  const { data } = await serverClient.put<ProductCategoryRecord>(`/api/v1/product-categories/${id}`, input);
  return data;
}

export async function updateProductType(id: string, input: ProductTypeInput) {
  const { data } = await serverClient.put<ProductTypeRecord>(`/api/v1/product-types/${id}`, input);
  return data;
}

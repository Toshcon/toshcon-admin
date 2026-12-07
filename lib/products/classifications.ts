import { APIS } from "@/constants/apis";
import { adminClient } from "@/lib/axios/admin-client";
import type { ProductCategoryCreateInput, ProductCategoryInput, ProductCategoryRecord, ProductTypeInput, ProductTypeRecord } from "@/types/product-classifications";

export async function fetchProductCategories(signal?: AbortSignal) {
  const { data } = await adminClient.get<ProductCategoryRecord[]>(APIS.admin.productCategories.list, { signal });
  return data;
}

export async function createProductCategory(input: ProductCategoryCreateInput) {
  const { data } = await adminClient.post<ProductCategoryRecord>(APIS.admin.productCategories.list, input);
  return data;
}

export async function createProductType(input: ProductTypeInput) {
  const { data } = await adminClient.post<ProductTypeRecord>(APIS.admin.productTypes.list, input);
  return data;
}

export async function fetchProductTypes(signal?: AbortSignal, categoryId?: string) {
  const { data } = await adminClient.get<(ProductTypeRecord & { categoryName: string })[]>(APIS.admin.productTypes.list, { signal, params: { categoryId } });
  return data;
}

export async function fetchProductCategory(id: string, signal?: AbortSignal) {
  const { data } = await adminClient.get<ProductCategoryRecord>(APIS.admin.productCategories.detail(id), { signal });
  return data;
}

export async function updateProductCategory(id: string, input: ProductCategoryInput) {
  const { data } = await adminClient.put<ProductCategoryRecord>(APIS.admin.productCategories.detail(id), input);
  return data;
}

export async function updateProductType(id: string, input: ProductTypeInput) {
  const { data } = await adminClient.put<ProductTypeRecord>(APIS.admin.productTypes.detail(id), input);
  return data;
}

export async function reorderProductTypes(productCategoryId: string, orderedIds: string[]) {
  const { data } = await adminClient.put<ProductTypeRecord[]>(APIS.admin.productTypes.order, { productCategoryId, orderedIds });
  return data;
}

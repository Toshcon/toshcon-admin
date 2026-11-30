import { APIS } from "@/constants/apis";
import { serverClient } from "@/lib/axios/clients";
import type { ProductCategoryCreateInput, ProductCategoryInput, ProductCategoryRecord, ProductTypeInput, ProductTypeRecord } from "@/types/product-classifications";

export async function fetchProductCategories(signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductCategoryRecord[]>(APIS.server.productCategories, { signal });
  return data;
}

export async function createProductCategory(input: ProductCategoryCreateInput) {
  const { data } = await serverClient.post<ProductCategoryRecord>(APIS.server.productCategories, input);
  return data;
}

export async function createProductType(input: ProductTypeInput) {
  const { data } = await serverClient.post<ProductTypeRecord>(APIS.server.productTypes, input);
  return data;
}

export async function fetchProductTypes(signal?: AbortSignal, categoryId?: string) {
  const { data } = await serverClient.get<(ProductTypeRecord & { categoryName: string })[]>(APIS.server.productTypes, { signal, params: { categoryId } });
  return data;
}

export async function fetchProductCategory(id: string, signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductCategoryRecord>(APIS.server.productCategory(id), { signal });
  return data;
}

export async function fetchProductType(id: string, signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductTypeRecord>(APIS.server.productType(id), { signal });
  return data;
}

export async function updateProductCategory(id: string, input: ProductCategoryInput) {
  const { data } = await serverClient.put<ProductCategoryRecord>(APIS.server.productCategory(id), input);
  return data;
}

export async function updateProductType(id: string, input: ProductTypeInput) {
  const { data } = await serverClient.put<ProductTypeRecord>(APIS.server.productType(id), input);
  return data;
}

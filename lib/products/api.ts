import { APIS } from "@/constants/apis";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { serverClient } from "@/lib/axios/clients";
import type { ProductCreateInput, ProductDetails, ProductDraft, ProductFile, ProductOptions } from "@/types/products";

export async function createProduct(input: ProductCreateInput) {
  const { data } = await serverClient.post<ProductDetails>(APIS.server.products.list, input);
  return { product: data, images: [], documents: [] } satisfies ProductDraft;
}

export async function fetchProducts(signal?: AbortSignal) {
  const { data } = await serverClient.get<ProductDetails[]>(APIS.server.products.list, { signal });
  return data;
}

export async function fetchProduct(id: string, signal?: AbortSignal) {
  const [product, images, documents] = await Promise.all([
    serverClient.get<ProductDetails>(APIS.server.products.detail(id), { signal }),
    serverClient.get<ProductFile[]>(APIS.server.products.section(id, "images"), { signal }),
    serverClient.get<ProductFile[]>(APIS.server.products.section(id, "documents"), { signal }),
  ]);
  return { product: product.data, images: images.data, documents: documents.data };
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
  if (section === 0) {
    const { data } = await serverClient.put<ProductDetails>(APIS.server.products.section(id, "details"), body);
    return { ...draft, product: data };
  }
  if (section === 1) {
    const { data } = await serverClient.put<{ images: ProductFile[]; updatedAt: string }>(APIS.server.products.section(id, "images"), body);
    return { ...draft, product: { ...product, updatedAt: data.updatedAt }, images: data.images };
  }
  const { data } = await serverClient.put<{ documents: ProductFile[]; updatedAt: string }>(APIS.server.products.section(id, "documents"), body);
  return { ...draft, product: { ...product, updatedAt: data.updatedAt }, documents: data.documents };
}

export function productErrorMessage(error: unknown) {
  return requestErrorMessage(error, "We couldn’t complete your request. Please try again.");
}

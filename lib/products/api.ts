import { APIS } from "@/constants/apis";
import { requestErrorMessage } from "@/lib/axios/error-message";
import { adminClient } from "@/lib/axios/admin-client";
import type { ProductCreateInput, ProductDetails, ProductDraft, ProductFile, ProductOptions, ProductSeo } from "@/types/products";

type ProductSeoColumns = {
  metaTitle: string | null;
  metaDescription: string | null;
  keywords: string | null;
  metaTags: string | null;
  metaSchema: unknown;
};

export async function createProduct(input: ProductCreateInput) {
  const { data } = await adminClient.post<ProductDetails>(APIS.admin.products.list, input);
  return { product: data, images: [], documents: [] } satisfies ProductDraft;
}

export async function fetchProducts(signal?: AbortSignal) {
  const { data } = await adminClient.get<ProductDetails[]>(APIS.admin.products.list, { signal });
  return data;
}

export async function fetchProduct(id: string, signal?: AbortSignal) {
  const [product, images, documents] = await Promise.all([
    adminClient.get<ProductDetails & ProductSeoColumns>(APIS.admin.products.detail(id), { signal }),
    adminClient.get<ProductFile[]>(APIS.admin.products.section(id, "images"), { signal }),
    adminClient.get<ProductFile[]>(APIS.admin.products.section(id, "documents"), { signal }),
  ]);
  const { metaTitle, metaDescription, keywords, metaTags, metaSchema, ...details } = product.data;
  const seo: ProductSeo = {
    title: metaTitle ?? "",
    description: metaDescription ?? "",
    keywords: keywords ?? "",
    metaTags: metaTags ?? "",
    metaSchema: metaSchema == null ? "" : JSON.stringify(metaSchema, null, 2),
  };
  return { product: details, images: images.data, documents: documents.data, seo };
}

export async function saveProductSeo(id: string, seo: ProductSeo) {
  const { data } = await adminClient.put<{ updatedAt: string }>(APIS.admin.products.section(id, "seo"), {
    metaTitle: seo.title || null,
    metaDescription: seo.description || null,
    keywords: seo.keywords || null,
    metaTags: seo.metaTags || null,
    metaSchema: seo.metaSchema || null,
  });
  return data;
}

export async function fetchProductOptions(signal?: AbortSignal) {
  const { data } = await adminClient.get<ProductOptions>(APIS.admin.products.options, { signal });
  return data;
}

export async function saveProductSection(id: string, section: number, draft: ProductDraft) {
  const product = draft.product;
  const body = section === 0 ? {
    zId: product.zId,
    name: product.name, slug: product.slug, sku: product.sku,
    description: product.description, stockQuantity: product.stockQuantity,
    specification: product.specification,
    youtubeUrl: product.youtubeUrl,
    productCategoryId: product.productCategoryId, productTypeId: product.productTypeId,
    bannerImage: product.bannerImage, isActive: product.isActive,
    unitPrice: product.unitPrice, dealerPrice: product.dealerPrice, gstRate: product.gstRate,
    productGroup: product.productGroup, productCode: product.productCode, hsnCode: product.hsnCode,
  } : section === 1 ? draft.images : draft.documents;
  if (section === 0) {
    const { data } = await adminClient.put<ProductDetails>(APIS.admin.products.section(id, "details"), body);
    return { ...draft, product: data };
  }
  if (section === 1) {
    const { data } = await adminClient.put<{ images: ProductFile[]; updatedAt: string }>(APIS.admin.products.section(id, "images"), body);
    return { ...draft, product: { ...product, updatedAt: data.updatedAt }, images: data.images };
  }
  const { data } = await adminClient.put<{ documents: ProductFile[]; updatedAt: string }>(APIS.admin.products.section(id, "documents"), body);
  return { ...draft, product: { ...product, updatedAt: data.updatedAt }, documents: data.documents };
}

export function productErrorMessage(error: unknown) {
  return requestErrorMessage(error, "We couldn’t complete your request. Please try again.");
}

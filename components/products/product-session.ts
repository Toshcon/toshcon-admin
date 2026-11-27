"use client";

import { useSyncExternalStore } from "react";
import { mockProducts } from "@/lib/records/mock-data";
import type { ProductRecord } from "@/types/records";

export interface ProductFile {
  id: string;
  name: string;
  url: string;
  displayName: string;
}

export interface ProductDraft {
  product: ProductRecord;
  images: ProductFile[];
  documents: ProductFile[];
}

let products = mockProducts;
const drafts = new Map<string, ProductDraft>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useProducts() {
  return useSyncExternalStore(subscribe, () => products, () => mockProducts);
}

export function getProductDraft(product: ProductRecord): ProductDraft {
  return drafts.get(product.id) ?? {
    product,
    images: product.bannerImage ? [{ id: "banner", name: "Banner image", displayName: "Banner image", url: product.bannerImage }] : [],
    documents: [],
  };
}

export function saveProductDraft(draft: ProductDraft) {
  drafts.set(draft.product.id, draft);
  products = products.map((product) => product.id === draft.product.id ? draft.product : product);
  listeners.forEach((listener) => listener());
}

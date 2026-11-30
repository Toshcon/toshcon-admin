export interface ProductCategoryInput {
  name: string;
  slug: string;
  description: string | null;
  bannerImage: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductCategoryRecord extends ProductCategoryInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductCategoryCreateInput extends ProductCategoryInput {
  types?: ProductCategoryInput[];
}

export interface ProductTypeInput extends ProductCategoryInput {
  productCategoryId: string;
}

export interface ProductTypeRecord extends ProductTypeInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

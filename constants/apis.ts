export const APIS = {
  server: {
    health: "/health",
    users: "/api/v1/users",
    organisations: "/api/v1/organisations",
    products: "/api/v1/products",
    product: (id: string) => `/api/v1/products/${id}`,
    productOptions: "/api/v1/products/options",
    productSection: (id: string, section: "details" | "images" | "documents") => `/api/v1/products/${id}/${section}`,
    productCategories: "/api/v1/product-categories",
    productCategory: (id: string) => `/api/v1/product-categories/${id}`,
    productTypes: "/api/v1/product-types",
    productType: (id: string) => `/api/v1/product-types/${id}`,
    uploads: {
      images: "/api/v1/uploads/images",
      documents: "/api/v1/uploads/documents",
      file: "/api/v1/uploads/file",
    },
  },
  // Add Zoho endpoint keys here when the integration is implemented.
  zoho: {},
} as const;

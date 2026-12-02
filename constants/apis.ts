export const APIS = {
  server: {
    health: "/health",
    users: "/api/v1/users",
    organisations: "/api/v1/organisations",
    products: {
      list: "/api/v1/products",
      detail: (id: string) => `/api/v1/products/${id}`,
      options: "/api/v1/products/options",
      section: (id: string, section: "details" | "images" | "documents") => `/api/v1/products/${id}/${section}`,
    },
    productCategories: {
      list: "/api/v1/product-categories",
      detail: (id: string) => `/api/v1/product-categories/${id}`,
    },
    productTypes: {
      list: "/api/v1/product-types",
      detail: (id: string) => `/api/v1/product-types/${id}`,
    },
    uploads: {
      images: "/api/v1/uploads/images",
      documents: "/api/v1/uploads/documents",
      file: "/api/v1/uploads/file",
    },
  },
  // Add Zoho endpoint keys here when the integration is implemented.
  zoho: {},
} as const;

export const APIS = {
  admin: {
    health: "/health",
    users: "/users",
    enquiries: { analytics: "/enquiries/analytics" },
    organisations: "/organisations",
    careers: {
      list: "/careers",
      detail: (id: string) => `/careers/${id}`,
    },
    events: {
      list: "/events",
      detail: (id: string) => `/events/${id}`,
      seo: (id: string) => `/events/${id}/seo`,
    },
    applications: {
      list: "/applications",
      status: (id: string) => `/applications/${id}/status`,
      file: (id: string) => `/applications/${id}/file`,
    },
    products: {
      list: "/products",
      detail: (id: string) => `/products/${id}`,
      options: "/products/options",
      section: (id: string, section: "details" | "images" | "documents" | "seo") => `/products/${id}/${section}`,
    },
    productCategories: {
      list: "/product-categories",
      detail: (id: string) => `/product-categories/${id}`,
    },
    productTypes: {
      list: "/product-types",
      order: "/product-types/order",
      detail: (id: string) => `/product-types/${id}`,
    },
    uploads: {
      create: "/uploads",
      file: "/uploads/file",
    },
  },
  // Add Zoho endpoint keys here when the integration is implemented.
  zoho: {},
} as const;

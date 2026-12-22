const id = "[0-9a-f-]{36}";
const routes: Record<string, RegExp> = {
  GET: new RegExp(`^(health|users|enquiries(/analytics)?|organisations|organisations/${id}/review|organisations/${id}/certificates/${id}/file|products|products/options|products/${id}(/(images|documents))?|product-categories(/${id})?|product-types(/${id})?|uploads/file|careers|applications|applications/${id}/file|events)$`),
  POST: new RegExp(`^(products|product-categories|product-types|uploads|organisations/${id}/notification|careers|events)$`),
  PUT: new RegExp(`^(products/${id}/(details|images|documents|seo)|(product-categories|product-types)/${id}|product-types/order|careers/${id}|events/${id}(/seo)?)$`),
  PATCH: new RegExp(`^((users|organisations)/${id}/approval|organisations/${id}/rejection|applications/${id}/status)$`),
  DELETE: new RegExp(`^(careers|events)/${id}$`),
};

export function adminApiTarget(method: string, path: string) {
  if (!routes[method]?.test(path)) return null;
  return path === "health" ? "/api/v1/admin/health" : `/api/v1/${path}`;
}

export function adminApiParams(path: string, query: URLSearchParams) {
  if (path === "uploads/file") return { key: query.get("key") ?? "" };
  if (path === "product-types" && query.has("categoryId")) return { categoryId: query.get("categoryId") };
  if (path === "enquiries/analytics") return Object.fromEntries(
    ["days", "interval"].filter((key) => query.has(key)).map((key) => [key, query.get(key)]),
  );
  return {};
}

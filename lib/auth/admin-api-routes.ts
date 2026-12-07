const id = "[0-9a-f-]{36}";
const routes: Record<string, RegExp> = {
  GET: new RegExp(`^(health|users|organisations|organisations/${id}/review|organisations/${id}/certificates/${id}/file|products|products/options|products/${id}(/(images|documents))?|product-categories(/${id})?|product-types(/${id})?|uploads/file)$`),
  POST: new RegExp(`^(products|product-categories|product-types|uploads|organisations/${id}/notification)$`),
  PUT: new RegExp(`^(products/${id}/(details|images|documents)|(product-categories|product-types)/${id}|product-types/order)$`),
  PATCH: new RegExp(`^((users|organisations)/${id}/approval|organisations/${id}/rejection)$`),
};

export function adminApiTarget(method: string, path: string) {
  if (!routes[method]?.test(path)) return null;
  return path === "health" ? "/api/v1/admin/health" : `/api/v1/${path}`;
}

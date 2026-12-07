import assert from "node:assert/strict";
import { test } from "node:test";
import { adminApiTarget } from "../lib/auth/admin-api-routes.ts";

const id = "00000000-0000-4000-8000-000000000001";
test("the session proxy covers every admin API with its supported method", () => {
  for (const [method, path] of [
    ["GET", "users"], ["GET", "organisations"], ["GET", `organisations/${id}/review`],
    ["GET", `organisations/${id}/certificates/${id}/file`], ["PATCH", `users/${id}/approval`], ["PATCH", `organisations/${id}/approval`],
    ["PATCH", `organisations/${id}/rejection`], ["POST", `organisations/${id}/notification`],
    ["GET", "products"], ["POST", "products"], ["GET", "products/options"], ["GET", `products/${id}`],
    ["GET", `products/${id}/images`], ["GET", `products/${id}/documents`],
    ["PUT", `products/${id}/details`], ["PUT", `products/${id}/images`], ["PUT", `products/${id}/documents`],
    ["GET", "product-categories"], ["POST", "product-categories"], ["GET", `product-categories/${id}`], ["PUT", `product-categories/${id}`],
    ["GET", "product-types"], ["POST", "product-types"], ["GET", `product-types/${id}`], ["PUT", `product-types/${id}`],
    ["PUT", "product-types/order"],
    ["POST", "uploads"], ["GET", "uploads/file"],
  ]) assert.equal(adminApiTarget(method, path), `/api/v1/${path}`);
  assert.equal(adminApiTarget("GET", "health"), "/api/v1/admin/health");
});

test("the admin proxy cannot forward arbitrary routes, methods, or authentication endpoints", () => {
  for (const [method, path] of [["GET", "auth/me"], ["POST", "auth/signup"], ["GET", "../auth/me"], ["GET", "users/me/gst-certificates"],
    ["GET", "products/invalid-id"], ["POST", "uploads/file"], ["DELETE", `products/${id}`], ["PATCH", `products/${id}/details`],
    ["GET", "https://example.com"], ["GET", "uploads/file/extra"]]) assert.equal(adminApiTarget(method, path), null);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { adminApiParams, adminApiTarget } from "../lib/auth/admin-api-routes.ts";

const id = "00000000-0000-4000-8000-000000000001";
test("the session proxy covers every admin API with its supported method", () => {
  for (const [method, path] of [
    ["GET", "users"], ["GET", "enquiries"], ["GET", "enquiries/analytics"], ["GET", "organisations"], ["GET", `organisations/${id}/review`],
    ["GET", `organisations/${id}/certificates/${id}/file`], ["PATCH", `users/${id}/approval`], ["PATCH", `organisations/${id}/approval`],
    ["PATCH", `organisations/${id}/rejection`], ["POST", `organisations/${id}/notification`],
    ["GET", "products"], ["POST", "products"], ["GET", "products/options"], ["GET", `products/${id}`],
    ["GET", `products/${id}/images`], ["GET", `products/${id}/documents`],
    ["PUT", `products/${id}/details`], ["PUT", `products/${id}/images`], ["PUT", `products/${id}/documents`],
    ["GET", "product-categories"], ["POST", "product-categories"], ["GET", `product-categories/${id}`], ["PUT", `product-categories/${id}`],
    ["GET", "product-types"], ["POST", "product-types"], ["GET", `product-types/${id}`], ["PUT", `product-types/${id}`],
    ["PUT", "product-types/order"],
    ["POST", "uploads"], ["GET", "uploads/file"],
    ["GET", "careers"], ["POST", "careers"], ["PUT", `careers/${id}`], ["DELETE", `careers/${id}`],
    ["GET", "events"], ["POST", "events"], ["PUT", `events/${id}`], ["PUT", `events/${id}/seo`], ["DELETE", `events/${id}`],
    ["GET", "applications"], ["PATCH", `applications/${id}/status`], ["GET", `applications/${id}/file`],
  ]) assert.equal(adminApiTarget(method, path), `/api/v1/${path}`);
  assert.equal(adminApiTarget("GET", "health"), "/api/v1/admin/health");
});

test("enquiry analytics forwards its filters through the session proxy", () => {
  assert.deepEqual(adminApiParams("enquiries/analytics", new URLSearchParams("days=90&interval=weekly&asOf=2000-01-01")), { days: "90", interval: "weekly" });
  assert.deepEqual(adminApiParams("enquiries/analytics", new URLSearchParams()), {});
  assert.deepEqual(adminApiParams("enquiries", new URLSearchParams("days=90")), {});
  assert.equal(adminApiTarget("POST", "enquiries/analytics"), null);
  assert.equal(adminApiTarget("GET", "enquiries/analytics/extra"), null);
});

test("the admin proxy cannot forward arbitrary routes, methods, or authentication endpoints", () => {
  for (const [method, path] of [["GET", "auth/me"], ["POST", "auth/signup"], ["GET", "../auth/me"], ["GET", "users/me/gst-certificates"],
    ["GET", "products/invalid-id"], ["POST", "uploads/file"], ["DELETE", `products/${id}`], ["PATCH", `products/${id}/details`],
    ["GET", "https://example.com"], ["GET", "uploads/file/extra"], ["POST", "enquiries"], ["PATCH", `enquiries/${id}`],
    ["POST", "applications"], ["GET", "applications/invalid/file"], ["PUT", `applications/${id}/status`], ["DELETE", "careers/invalid"], ["DELETE", "careers"], ["DELETE", "events/invalid"], ["DELETE", "events"], ["DELETE", `applications/${id}`]]) assert.equal(adminApiTarget(method, path), null);
});

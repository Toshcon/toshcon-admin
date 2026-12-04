import assert from "node:assert/strict";
import { test } from "node:test";
import { openSession, sealSession } from "../lib/auth/session-crypto.ts";
import { adminLoginResponseSchema } from "../validations/admin-auth.schema.ts";

const secret = "test-admin-secret-with-at-least-32-characters";

test("admin login consumes the server response envelope for sessions and MFA", () => {
  const result = { kind: "authenticated", accessToken: "test-token", expiresIn: 3600 };
  assert.deepEqual(adminLoginResponseSchema.parse({ data: result }).data, result);
  assert.equal(adminLoginResponseSchema.safeParse(result).success, false);
  const challenge = { kind: "challenge", challenge: { name: "EMAIL_OTP", session: "session", username: "admin@example.com" } };
  assert.deepEqual(adminLoginResponseSchema.parse({ data: challenge }).data, challenge);
  assert.equal(adminLoginResponseSchema.safeParse({ data: { ...result, expiresIn: 0 } }).success, false);
});

test("admin session cookies encrypt tokens and reject tampering or another secret", () => {
  const session = { accessToken: "private-cognito-access-token", expiresAt: Date.now() + 60_000 };
  const value = sealSession(session, secret);
  assert.deepEqual(openSession(value, secret), session);
  assert.ok(!Buffer.from(value, "base64url").toString("utf8").includes(session.accessToken));
  const altered = Buffer.from(value, "base64url");
  altered[altered.length - 1] ^= 1;
  assert.equal(openSession(altered.toString("base64url"), secret), null);
  assert.equal(openSession(value, "another-secret"), null);
  assert.notEqual(value, sealSession(session, secret));
});

test("expired, empty and malformed admin session cookies fail closed", () => {
  for (const session of [{ accessToken: "token", expiresAt: Date.now() - 1 }, { accessToken: "", expiresAt: Date.now() + 60_000 }]) {
    assert.equal(openSession(sealSession(session, secret), secret), null);
  }
  for (const value of ["", "malformed", "{}", "a".repeat(100)]) assert.equal(openSession(value, secret), null);
});

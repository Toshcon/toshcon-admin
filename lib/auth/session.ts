import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { adminAuthSecret } from "@/env.server";
import { serverClient } from "@/lib/axios/clients";
import { openSession } from "./session-crypto";

export const ADMIN_COOKIE = "toshcon-admin.session";

export async function readAdminSession() {
  await connection();
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!value) return null;
  try { return openSession(value, adminAuthSecret()); }
  catch { return null; }
}

export async function requireAdminSession() {
  const session = await readAdminSession();
  if (!session) redirect("/auth/login");
  try { await serverClient.get("/api/v1/auth/admin-session", { headers: { Authorization: `Bearer ${session.accessToken}` } }); }
  catch { redirect("/auth/login"); }
  return session;
}

export function sameOrigin(request: Request) {
  return request.headers.get("origin") === new URL(request.url).origin;
}

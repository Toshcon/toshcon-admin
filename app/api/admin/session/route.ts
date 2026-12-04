import { NextResponse } from "next/server";
import axios from "axios";
import { adminAuthSecret } from "@/env.server";
import { serverClient } from "@/lib/axios/clients";
import { ADMIN_COOKIE, sameOrigin } from "@/lib/auth/session";
import { sealSession } from "@/lib/auth/session-crypto";
import { adminLoginSchema, adminLoginResponseSchema } from "@/validations/admin-auth.schema";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  const input = adminLoginSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: "Check the sign-in details." }, { status: 400 });
  let secret;
  try { secret = adminAuthSecret(); }
  catch { return NextResponse.json({ message: "Admin sign-in needs AUTH_SECRET configured on the admin server." }, { status: 503 }); }
  try {
    const responseData = await serverClient.post("/api/v1/auth/login", input.data);
    const data = adminLoginResponseSchema.parse(responseData.data).data;
    if (data.kind === "challenge") return NextResponse.json({ challenge: data.challenge }, { headers: { "Cache-Control": "no-store" } });
    await serverClient.get("/api/v1/auth/admin-session", { headers: { Authorization: `Bearer ${data.accessToken}` } });
    const maxAge = Math.min(data.expiresIn, 3600);
    const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(ADMIN_COOKIE, sealSession({ accessToken: data.accessToken, expiresAt: Date.now() + maxAge * 1000 }, secret),
      { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge });
    return response;
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status ?? 502 : 502;
    const message = axios.isAxiosError(error) && typeof error.response?.data?.message === "string" ? error.response.data.message : "Unable to sign in. Please try again.";
    return NextResponse.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
  }
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}

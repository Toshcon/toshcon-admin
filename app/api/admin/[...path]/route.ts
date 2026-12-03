import { NextResponse } from "next/server";
import axios from "axios";
import { readAdminSession, sameOrigin } from "@/lib/auth/session";
import { serverClient } from "@/lib/axios/clients";
import { adminApiTarget } from "@/lib/auth/admin-api-routes";

async function proxy(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (request.method !== "GET" && !sameOrigin(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ message: "Sign in to admin again." }, { status: 401 });
  const path = (await params).path.join("/");
  const target = adminApiTarget(request.method, path);
  if (!target) return NextResponse.json({ message: "Not found." }, { status: 404 });
  try {
    const input = request.method !== "GET" ? await request.json() : undefined;
    if (path === "uploads" && !["images", "documents"].includes(input?.kind)) return NextResponse.json({ message: "Choose an image or document upload." }, { status: 400 });
    const query = new URL(request.url).searchParams;
    const params = path === "uploads/file" ? { key: query.get("key") ?? "" }
      : path === "product-types" && query.has("categoryId") ? { categoryId: query.get("categoryId") } : {};
    const upstream = await serverClient.request({ url: target, method: request.method, params,
      headers: { Authorization: `Bearer ${session.accessToken}` },
      ...(input !== undefined ? { data: input } : {}),
      ...(path === "uploads/file" ? { maxRedirects: 0, validateStatus: (status: number) => status === 302 } : {}),
    });
    const { data, status } = upstream;
    if (path.endsWith("/file")) {
      const response = NextResponse.redirect(path === "uploads/file" ? upstream.headers.location : data.url);
      response.headers.set("Cache-Control", "no-store");
      return response;
    }
    return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status ?? 502 : 400;
    const message = axios.isAxiosError(error) && typeof error.response?.data?.message === "string" ? error.response.data.message : "Unable to process this request. Please try again.";
    return NextResponse.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
  }
}
export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH };

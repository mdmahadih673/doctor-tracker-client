import type { NextRequest } from "next/server";

type RouteContext = { params: Promise<{ path: string[] }> };

async function forward(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  const backendOrigin = (process.env.BACKEND_API_URL || "http://localhost:5000").replace(/\/$/, "");
  const target = new URL(`${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`, `${backendOrigin}/`);
  const headers = new Headers();

  for (const header of ["accept", "content-type", "cookie"]) {
    const value = request.headers.get(header);
    if (value) headers.set(header, value);
  }

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body: request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer(),
      cache: "no-store",
      redirect: "manual",
    });
    const responseHeaders = new Headers();
    for (const header of ["content-type", "cache-control", "set-cookie"]) {
      const value = upstream.headers.get(header);
      if (value) responseHeaders.set(header, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json({ error: "The API service is unavailable. Please try again." }, { status: 502 });
  }
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
export const PUT = forward;
export const DELETE = forward;

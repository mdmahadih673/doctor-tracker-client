import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/features/auth/lib/auth";

const testRoles = ["patient", "doctor", "admin"] as const;
type TestRole = (typeof testRoles)[number];

export async function POST(request: NextRequest) {
  const host = request.headers.get("host")?.toLowerCase();
  const requestHost = host?.split(":")[0];
  if (
    process.env.NODE_ENV !== "development" ||
    !["localhost", "127.0.0.1"].includes(requestHost ?? "")
  ) {
    return NextResponse.json({ error: "Test login is only available during local development." }, { status: 404 });
  }

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host.toLowerCase() !== host) {
        return NextResponse.json({ error: "Test login requests must come from this local app." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Test login requests must come from this local app." }, { status: 403 });
    }
  }

  let role: unknown;
  try {
    ({ role } = await request.json());
  } catch {
    return NextResponse.json({ error: "Choose a test account." }, { status: 400 });
  }

  if (!testRoles.includes(role as TestRole)) {
    return NextResponse.json({ error: "Choose a valid test account." }, { status: 400 });
  }

  const prefix = `TEST_${String(role).toUpperCase()}`;
  const email = process.env[`${prefix}_EMAIL`];
  const password = process.env[`${prefix}_PASSWORD`];
  if (!email || !password) {
    return NextResponse.json({ error: "Local test account credentials are not configured." }, { status: 503 });
  }

  try {
    const result = await auth.api.signInEmail({
      body: { email, password, rememberMe: true },
      headers: request.headers,
      returnHeaders: true,
    });

    if (result.response.user.role !== role) {
      return NextResponse.json({ error: "The selected test account does not have the expected role." }, { status: 403 });
    }

    const responseHeaders = new Headers();
    for (const cookie of result.headers.getSetCookie()) {
      responseHeaders.append("set-cookie", cookie);
    }

    return NextResponse.json({ success: true }, { headers: responseHeaders });
  } catch {
    return NextResponse.json(
      { error: "Test login failed. Check the local test account credentials." },
      { status: 401 },
    );
  }
}

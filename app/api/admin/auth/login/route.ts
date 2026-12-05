
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const BACKEND_URL = (
  process.env.AUTH_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001"
).replace(/\/$/, "");

const COOKIE_NAME = "skyhub_admin_refresh";

// ========================================
// TRUSTED WEBSITE ORIGINS
// ========================================

const ALLOWED_ORIGINS = new Set<string>([
  "https://skyhubacademy.com",
  "https://www.skyhubacademy.com",
]);

if (process.env.NODE_ENV !== "production") {
  ALLOWED_ORIGINS.add("http://localhost:3000");
  ALLOWED_ORIGINS.add("http://127.0.0.1:3000");
}

type LoginResponse = {
  accessToken?: string;
  message?: string;
};

export async function POST(request: NextRequest) {
  try {
    // Allow requests only from trusted website origins.
    const origin = request.headers.get("origin");

    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return NextResponse.json(
        { message: "Request origin is not allowed" },
        { status: 403 }
      );
    }

    const body: unknown = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      !("email" in body) ||
      !("password" in body)
    ) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    const { email, password } = body as {
      email?: unknown;
      password?: unknown;
    };

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { message: "Valid email and password are required" },
        { status: 400 }
      );
    }

    // Forward login credentials to NestJS.
    const backendResponse = await fetch(
      `${BACKEND_URL}/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
        cache: "no-store",
      }
    );

    if (!backendResponse.ok) {
      return NextResponse.json(
        {
          message:
            backendResponse.status === 401
              ? "Invalid credentials or email not verified."
              : backendResponse.status === 429
                ? "Too many login attempts. Please try again later."
                : "Login failed. Please try again.",
        },
        {
          status: backendResponse.status,
        }
      );
    }

    const data: LoginResponse =
      await backendResponse.json();

    if (
      typeof data.accessToken !== "string" ||
      !data.accessToken
    ) {
      return NextResponse.json(
        { message: "Invalid backend login response" },
        { status: 502 }
      );
    }

    // Read the HTTP-only refresh cookie from NestJS.
    const setCookieHeaders =
      backendResponse.headers.getSetCookie();

    const refreshCookie = setCookieHeaders.find(
      (cookie) =>
        cookie.startsWith("skyhub_refresh_token=")
    );

    const refreshToken = refreshCookie
      ?.split(";")[0]
      ?.slice("skyhub_refresh_token=".length);

    if (!refreshToken) {
      return NextResponse.json(
        { message: "Refresh session was not created" },
        { status: 502 }
      );
    }

    // Create a separate HTTP-only cookie
    // on the Next.js website.
    const response = NextResponse.json({
      accessToken: data.accessToken,
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: refreshToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to the authentication server" },
      { status: 502 }
    );
  }
}

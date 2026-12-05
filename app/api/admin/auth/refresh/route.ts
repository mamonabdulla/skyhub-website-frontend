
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
    "https://skyhub-website-frontend.vercel.app",

]);

if (process.env.NODE_ENV !== "production") {
  ALLOWED_ORIGINS.add("http://localhost:3000");
  ALLOWED_ORIGINS.add("http://127.0.0.1:3000");
}

type RefreshResponse = {
  accessToken?: string;
};

function clearRefreshCookie(response: NextResponse) {
  response.cookies.delete(COOKIE_NAME);
  return response;
}

export async function POST(request: NextRequest) {
  // Reject browser requests from untrusted origins.
  const origin = request.headers.get("origin");

  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return NextResponse.json(
      { message: "Request origin is not allowed" },
      { status: 403 }
    );
  }

  const refreshToken =
    request.cookies.get(COOKIE_NAME)?.value;

  if (!refreshToken) {
    return NextResponse.json(
      { message: "Authentication required" },
      { status: 401 }
    );
  }

  try {
    const backendResponse = await fetch(
      `${BACKEND_URL}/auth/refresh`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refreshToken,
        }),
        cache: "no-store",
      }
    );

    if (!backendResponse.ok) {
      // A 401 means the refresh session is invalid.
      if (backendResponse.status === 401) {
        return clearRefreshCookie(
          NextResponse.json(
            { message: "Session expired. Please sign in again." },
            { status: 401 }
          )
        );
      }

      return NextResponse.json(
        { message: "Unable to refresh session" },
        { status: 502 }
      );
    }

    const data: RefreshResponse =
      await backendResponse.json();

    if (!data.accessToken) {
      return NextResponse.json(
        { message: "Invalid refresh response" },
        { status: 502 }
      );
    }

    // NestJS rotates the refresh token after every refresh.
    // Read the newly issued token from its Set-Cookie header.
    const setCookieHeaders =
      backendResponse.headers.getSetCookie();

    const rotatedCookie = setCookieHeaders.find(
      (cookie) =>
        cookie.startsWith("skyhub_refresh_token=")
    );

    const rotatedToken = rotatedCookie
      ?.split(";")[0]
      ?.slice("skyhub_refresh_token=".length);

    if (!rotatedToken) {
      return NextResponse.json(
        { message: "Rotated refresh cookie missing" },
        { status: 502 }
      );
    }

    const response = NextResponse.json({
      accessToken: data.accessToken,
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: rotatedToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json(
      { message: "Authentication server unavailable" },
      { status: 502 }
    );
  }
}

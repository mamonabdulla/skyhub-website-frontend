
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

export async function POST(request: NextRequest) {
  // STEP 1: Verify trusted request origin
  const origin = request.headers.get("origin");

  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return NextResponse.json(
      { message: "Request origin is not allowed" },
      { status: 403 }
    );
  }

  // STEP 2: Read the HTTP-only refresh cookie
  const refreshToken =
    request.cookies.get(COOKIE_NAME)?.value;

  if (!refreshToken) {
    const response = NextResponse.json({
      message: "Already signed out",
    });

    response.cookies.delete(COOKIE_NAME);

    return response;
  }

  try {
    // STEP 3: Revoke the backend refresh session
    const backendResponse = await fetch(
      `${BACKEND_URL}/auth/logout`,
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

    // Don't report successful logout if backend revocation failed.
    if (!backendResponse.ok) {
      return NextResponse.json(
        {
          message:
            "Unable to complete logout. Please try again.",
        },
        { status: 502 }
      );
    }

    // STEP 4: Delete the Next.js refresh cookie
    const response = NextResponse.json({
      message: "Logged out successfully",
    });

    response.cookies.delete(COOKIE_NAME);

    return response;
  } catch {
    return NextResponse.json(
      {
        message:
          "Authentication server unavailable. Please try again.",
      },
      { status: 502 }
    );
  }
}

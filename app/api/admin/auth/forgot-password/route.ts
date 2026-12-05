import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const BACKEND_URL = (
  process.env.AUTH_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001"
).replace(/\/$/, "");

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

const GENERIC_MESSAGE =
  "If an eligible account exists, a password reset email will be sent.";

function jsonResponse(
  message: string,
  status: number
) {
  return NextResponse.json(
    { message },
    {
      status,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}

// ========================================
// FORGOT PASSWORD API
// ========================================

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (!origin || !ALLOWED_ORIGINS.has(origin)) {
    return jsonResponse(
      "Request origin is not allowed.",
      403
    );
  }

  const contentType =
    request.headers.get("content-type") || "";

  if (!contentType.toLowerCase().startsWith("application/json")) {
    return jsonResponse(
      "Invalid request format.",
      415
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return jsonResponse(
      "Invalid request body.",
      400
    );
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("email" in body)
  ) {
    return jsonResponse(
      "Email address is required.",
      400
    );
  }

  const { email } = body;

  if (
    typeof email !== "string" ||
    !email.trim() ||
    email.trim().length > 180 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return jsonResponse(
      "Please enter a valid email address.",
      400
    );
  }

  try {
    const backendResponse = await fetch(
      `${BACKEND_URL}/auth/forgot-password`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email: email.trim(),
        }),

        cache: "no-store",

        redirect: "error",

        signal: AbortSignal.timeout(30000),
      }
    );

    if (backendResponse.status === 429) {
      return jsonResponse(
        "Too many requests. Please try again later.",
        429
      );
    }

    if (backendResponse.status === 400) {
      return jsonResponse(
        "Please enter a valid email address.",
        400
      );
    }

    if (!backendResponse.ok) {
      return jsonResponse(
        "Unable to process your request. Please try again later.",
        502
      );
    }

    // Never disclose whether an account exists.
    return jsonResponse(
      GENERIC_MESSAGE,
      200
    );
  } catch {
    return jsonResponse(
      "Unable to connect to the authentication server.",
      502
    );
  }
}
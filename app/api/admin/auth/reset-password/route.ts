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
// PASSWORD VALIDATION
// ========================================

function validatePassword(
  password: string
): string | null {
  if (Array.from(password).length < 8) {
    return "Password must be at least 8 characters long.";
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return "Password must not exceed 72 bytes.";
  }

  if (!/[A-Z]/.test(password)) {
    return "Password must contain an uppercase letter.";
  }

  if (!/[a-z]/.test(password)) {
    return "Password must contain a lowercase letter.";
  }

  if (!/[0-9]/.test(password)) {
    return "Password must contain a number.";
  }

  if (!/[^A-Za-z0-9\s]/.test(password)) {
    return "Password must contain a special character.";
  }

  return null;
}

// ========================================
// RESET PASSWORD API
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
    !("token" in body) ||
    !("newPassword" in body) ||
    !("confirmPassword" in body)
  ) {
    return jsonResponse(
      "Reset token and password are required.",
      400
    );
  }

  const {
    token,
    newPassword,
    confirmPassword,
  } = body;

  // ========================================
  // VALIDATE RESET TOKEN
  // ========================================

  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/.test(token)
  ) {
    return jsonResponse(
      "Invalid or expired password reset link.",
      400
    );
  }

  // ========================================
  // VALIDATE NEW PASSWORD
  // ========================================

  if (
    typeof newPassword !== "string" ||
    typeof confirmPassword !== "string"
  ) {
    return jsonResponse(
      "A valid password is required.",
      400
    );
  }

  const validationError =
    validatePassword(newPassword);

  if (validationError) {
    return jsonResponse(
      validationError,
      400
    );
  }

  if (newPassword !== confirmPassword) {
    return jsonResponse(
      "Passwords do not match.",
      400
    );
  }

  try {
    // ========================================
    // FORWARD REQUEST TO NESTJS
    // ========================================

    const backendResponse = await fetch(
      `${BACKEND_URL}/auth/reset-password`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          token,
          newPassword,
        }),

        cache: "no-store",

        redirect: "error",

        signal: AbortSignal.timeout(30000),
      }
    );

    if (backendResponse.status === 429) {
      return jsonResponse(
        "Too many attempts. Please try again later.",
        429
      );
    }

    if (backendResponse.status === 400) {
      const errorData: unknown =
        await backendResponse.json().catch(() => null);

      if (
        errorData &&
        typeof errorData === "object" &&
        "message" in errorData &&
        errorData.message ===
          "New password must be different from current password"
      ) {
        return jsonResponse(
          "New password must be different from your current password.",
          400
        );
      }

      return jsonResponse(
        "Invalid or expired password reset link.",
        400
      );
    }

    if (!backendResponse.ok) {
      return jsonResponse(
        "Unable to reset your password. Please try again.",
        502
      );
    }

    // ========================================
    // SUCCESSFUL PASSWORD RESET
    // ========================================

    const response = jsonResponse(
      "Password reset successful. Please sign in with your new password.",
      200
    );

    // Remove the current browser's admin refresh cookie.
    response.cookies.set({
      name: COOKIE_NAME,
      value: "",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch {
    return jsonResponse(
      "Unable to connect to the authentication server.",
      502
    );
  }
}
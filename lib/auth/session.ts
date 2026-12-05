import "server-only";

const BACKEND_URL = (
  process.env.AUTH_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001"
).replace(/\/$/, "");

const ALLOWED_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "STAFF",
] as const;

export type AdminRole =
  (typeof ALLOWED_ROLES)[number];

export type AdminSession = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
};

// Detailed cookie session validation result.
export type AdminCookieSessionResult =
  | {
      status: "valid";
      session: AdminSession;
    }
  | {
      status: "invalid";
    }
  | {
      status: "unavailable";
    };

type BackendSessionResponse = {
  user?: {
    id?: string;
    name?: string;
    email?: string;
    role?: string | null;
  };
  role?: string | null;
};

type BackendCookieSessionResponse = {
  authenticated?: boolean;
  user?: {
    id?: string;
    name?: string;
    email?: string;
    role?: string | null;
  };
  role?: string | null;
};

function isAdminRole(
  role: unknown
): role is AdminRole {
  return (
    typeof role === "string" &&
    ALLOWED_ROLES.some(
      (allowedRole) => allowedRole === role
    )
  );
}

// Verify the access token against the NestJS backend.
// Never trust the browser or decoded JWT payload alone.
export async function verifyAdminSession(
  accessToken: string
): Promise<AdminSession | null> {
  if (
    typeof accessToken !== "string" ||
    !accessToken.trim()
  ) {
    return null;
  }

  try {
    const response = await fetch(
      `${BACKEND_URL}/auth/session`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      return null;
    }

    const data: BackendSessionResponse =
      await response.json();

    const user = data.user;

    if (!user) {
      return null;
    }

    const role = user.role ?? data.role ?? null;

    if (
      typeof user.id !== "string" ||
      !user.id ||
      typeof user.name !== "string" ||
      typeof user.email !== "string" ||
      !isAdminRole(role)
    ) {
      return null;
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role,
    };
  } catch {
    return null;
  }
}

// SERVER-SIDE COOKIE SESSION VALIDATION
// Distinguishes invalid sessions from temporary
// backend or network failures.
export async function validateAdminCookieSessionStatus(
  refreshToken: string
): Promise<AdminCookieSessionResult> {
  // STEP 1: Validate the incoming token.
  if (
    typeof refreshToken !== "string" ||
    !refreshToken.trim() ||
    refreshToken.length > 1024
  ) {
    return {
      status: "invalid",
    };
  }

  // STEP 2: Read the private server-to-server secret.
  const internalSecret =
    process.env.INTERNAL_AUTH_SECRET;

  if (
    !internalSecret ||
    internalSecret.length < 32
  ) {
    return {
      status: "unavailable",
    };
  }

  try {
    // STEP 3: Validate the session through NestJS.
    const response = await fetch(
      `${BACKEND_URL}/auth/admin-session/validate`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-skyhub-internal-key": internalSecret,
        },
        body: JSON.stringify({
          refreshToken,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );

    // STEP 4: Handle temporary backend failures.
    if (!response.ok) {
      return {
        status: "unavailable",
      };
    }

    const data: BackendCookieSessionResponse =
      await response.json();

    // STEP 5: Handle explicitly invalid sessions.
    if (data.authenticated === false) {
      return {
        status: "invalid",
      };
    }

    // Unexpected backend response.
    if (data.authenticated !== true) {
      return {
        status: "unavailable",
      };
    }

    const user = data.user;

    if (!user) {
      return {
        status: "unavailable",
      };
    }

    const role =
      user.role ?? data.role ?? null;

    // STEP 6: Validate admin role.
    if (!isAdminRole(role)) {
      return {
        status: "invalid",
      };
    }

    // STEP 7: Validate user information.
    if (
      typeof user.id !== "string" ||
      !user.id ||
      typeof user.name !== "string" ||
      !user.name ||
      typeof user.email !== "string" ||
      !user.email
    ) {
      return {
        status: "unavailable",
      };
    }

    // STEP 8: Return the verified session.
    return {
      status: "valid",
      session: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
      },
    };
  } catch {
    // Backend offline, network failure,
    // timeout or unexpected response.
    return {
      status: "unavailable",
    };
  }
}

// Backward-compatible session validation.
// Preserves the existing return type for other callers.
export async function validateAdminCookieSession(
  refreshToken: string
): Promise<AdminSession | null> {
  const result =
    await validateAdminCookieSessionStatus(
      refreshToken
    );

  if (result.status !== "valid") {
    return null;
  }

  return result.session;
}
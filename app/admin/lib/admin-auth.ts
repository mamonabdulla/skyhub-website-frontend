"use client";

// =====================================
// API CONFIGURATION
// =====================================

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001"
).replace(/\/$/, "");

export const ACCESS_TOKEN_KEY =
  "skyhub_admin_access_token";

export const LEGACY_REFRESH_KEY =
  "skyhub_admin_refresh_token";

// =====================================
// TYPES
// =====================================

type RefreshResponse = {
  accessToken?: string;
};

// =====================================
// SHARED AUTH STATE
// =====================================

let pendingRefresh: Promise<string> | null = null;

let pendingLogout: Promise<void> | null = null;

let signingOut = false;

// =====================================
// AUTH ERROR
// =====================================

export class AdminAuthError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "AdminAuthError";
  }
}

// =====================================
// ACCESS TOKEN STORAGE
// =====================================

export function getAccessToken(): string | null {
  return sessionStorage.getItem(
    ACCESS_TOKEN_KEY
  );
}

export function setAccessToken(token: string) {
  sessionStorage.setItem(
    ACCESS_TOKEN_KEY,
    token
  );

  sessionStorage.removeItem(
    LEGACY_REFRESH_KEY
  );
}

export function clearAuthStorage() {
  sessionStorage.removeItem(
    ACCESS_TOKEN_KEY
  );

  sessionStorage.removeItem(
    LEGACY_REFRESH_KEY
  );
}

// =====================================
// SESSION EXPIRY
// =====================================

export function redirectToLogin() {
  clearAuthStorage();

  if (
    window.location.pathname !== "/admin/login"
  ) {
    window.location.replace("/admin/login");
  }
}

// =====================================
// JWT EXPIRY
// Used only for refresh scheduling.
// Backend validates the actual token.
// =====================================

export function getTokenExpiry(
  token: string
): number | null {
  try {
    const payloadPart = token.split(".")[1];

    if (!payloadPart) {
      return null;
    }

    const base64 = payloadPart
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const padded = base64.padEnd(
      Math.ceil(base64.length / 4) * 4,
      "="
    );

    const payload = JSON.parse(atob(padded));

    if (
      typeof payload.exp !== "number" ||
      !Number.isFinite(payload.exp)
    ) {
      return null;
    }

    return payload.exp * 1000;
  } catch {
    return null;
  }
}

// =====================================
// CENTRAL TOKEN REFRESH
// =====================================

export function refreshAccessToken():
  Promise<string> {
  if (signingOut) {
    return Promise.reject(
      new AdminAuthError(
        "Sign out is in progress.",
        401
      )
    );
  }

  // Reuse an existing refresh request.
  if (pendingRefresh) {
    return pendingRefresh;
  }

  pendingRefresh = (async () => {
    const response = await fetch(
      "/api/admin/auth/refresh",
      {
        method: "POST",

        credentials: "same-origin",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({}),

        cache: "no-store",
      }
    );

    if (response.status === 401) {
      if (!signingOut) {
        redirectToLogin();
      }

      throw new AdminAuthError(
        "Your session has expired. Please sign in again.",
        401
      );
    }

    if (!response.ok) {
      throw new AdminAuthError(
        "Unable to refresh your session.",
        response.status
      );
    }

    const data: RefreshResponse =
      await response.json();

    if (
      typeof data.accessToken !== "string" ||
      !data.accessToken
    ) {
      throw new AdminAuthError(
        "Invalid refresh response.",
        502
      );
    }

    // Do not restore an access token
    // while logout is in progress.
    if (signingOut) {
      throw new AdminAuthError(
        "Sign out is in progress.",
        401
      );
    }

    setAccessToken(data.accessToken);

    return data.accessToken;
  })();

  void pendingRefresh
    .finally(() => {
      pendingRefresh = null;
    })
    .catch(() => {
      // Original caller handles the error.
    });

  return pendingRefresh;
}

// =====================================
// GET VALID ACCESS TOKEN
// =====================================

export async function getValidAccessToken():
  Promise<string> {
  if (signingOut) {
    throw new AdminAuthError(
      "Sign out is in progress.",
      401
    );
  }

  // Wait for any ongoing token refresh.
  if (pendingRefresh) {
    return pendingRefresh;
  }

  const token = getAccessToken();

  if (!token) {
    return refreshAccessToken();
  }

  const expiry = getTokenExpiry(token);

  // Refresh shortly before expiration.
  if (
    expiry &&
    expiry <= Date.now() + 30_000
  ) {
    return refreshAccessToken();
  }

  return token;
}

// =====================================
// CENTRAL AUTHENTICATED FETCH
// =====================================

export async function authenticatedFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  // Only allow requests to the configured
  // backend API.
  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("\\")
  ) {
    throw new Error(
      "Invalid backend API path."
    );
  }

  let token = await getValidAccessToken();

  const request = (accessToken: string) => {
    if (signingOut) {
      throw new AdminAuthError(
        "Sign out is in progress.",
        401
      );
    }

    const headers = new Headers(
      options.headers
    );

    headers.set(
      "Authorization",
      `Bearer ${accessToken}`
    );

    // Do not set Content-Type for FormData.
    // Browser handles the multipart boundary.
    if (
      typeof options.body === "string" &&
      !headers.has("Content-Type")
    ) {
      headers.set(
        "Content-Type",
        "application/json"
      );
    }

    return fetch(`${API_URL}${path}`, {
      ...options,

      headers,

      cache: "no-store",
    });
  };

  let response = await request(token);

  // Retry once after an unauthorized response.
  if (response.status === 401) {
    if (options.signal?.aborted) {
      return response;
    }

    const latestToken = getAccessToken();

    token = pendingRefresh
      ? await pendingRefresh
      : latestToken && latestToken !== token
        ? latestToken
        : await refreshAccessToken();

    response = await request(token);
  }

  // Session is still unauthorized.
  if (
    response.status === 401 &&
    !signingOut
  ) {
    redirectToLogin();
  }

  // Return 403 normally so each module
  // can display its permission error.
  return response;
}

// =====================================
// READ API ERROR
// =====================================

export async function readApiError(
  response: Response
): Promise<string> {
  try {
    const data = await response.json() as {
      message?: string | string[];
    };

    if (Array.isArray(data.message)) {
      return data.message.join(", ");
    }

    if (typeof data.message === "string") {
      return data.message;
    }
  } catch {
    // Handle non-JSON response.
  }

  return `Request failed (${response.status})`;
}

// =====================================
// CENTRAL LOGOUT
// =====================================

export function logoutAdmin(): Promise<void> {
  if (pendingLogout) {
    return pendingLogout;
  }

  signingOut = true;

  pendingLogout = (async () => {
    try {
      // Allow an existing refresh request
      // to finish before revoking its session.
      if (pendingRefresh) {
        try {
          await pendingRefresh;
        } catch {
          // Continue with logout.
        }
      }

      const response = await fetch(
        "/api/admin/auth/logout",
        {
          method: "POST",

          credentials: "same-origin",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({}),

          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new AdminAuthError(
          await readApiError(response),
          response.status
        );
      }

      clearAuthStorage();

      window.location.replace("/admin/login");
    } catch (error) {
      signingOut = false;

      throw error;
    }
  })();

  void pendingLogout
    .finally(() => {
      pendingLogout = null;
    })
    .catch(() => {
      // Original caller handles the error.
    });

  return pendingLogout;
}
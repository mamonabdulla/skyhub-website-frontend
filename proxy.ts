import { NextRequest, NextResponse } from "next/server";
import { validateAdminCookieSessionStatus } from "./lib/auth/session";

const REFRESH_COOKIE_NAME = "skyhub_admin_refresh";

export async function proxy(request: NextRequest) {
  // STEP 1: Read the admin refresh cookie.
  const refreshToken = request.cookies.get(
    REFRESH_COOKIE_NAME
  )?.value;

  // STEP 2: Redirect to login if cookie is missing.
  if (!refreshToken) {
    const loginUrl = new URL(
      "/admin/login",
      request.url
    );

    return NextResponse.redirect(loginUrl);
  }

  // STEP 3: Verify the session against the backend.
  const result =
    await validateAdminCookieSessionStatus(refreshToken);

  // STEP 4: Handle temporary backend unavailability.
  // Do not delete the refresh cookie.
  // Do not allow access to protected dashboard data.
  if (result.status === "unavailable") {
    return new NextResponse(
      `<!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0"
          />
          <title>Service Temporarily Unavailable</title>

          <style>
            * {
              box-sizing: border-box;
            }

            body {
              margin: 0;
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 24px;
              background: #eef4fa;
              font-family: Arial, sans-serif;
              color: #102a43;
            }

            .error-card {
              width: 100%;
              max-width: 480px;
              padding: 42px 30px;
              background: #ffffff;
              border-radius: 20px;
              text-align: center;
              box-shadow: 0 12px 40px rgba(16, 42, 67, 0.08);
            }

            .status {
              display: inline-block;
              padding: 8px 16px;
              margin-bottom: 18px;
              border-radius: 30px;
              background: #fff3e0;
              color: #b45309;
              font-size: 12px;
              font-weight: 700;
              letter-spacing: 1px;
            }

            h1 {
              margin: 0 0 16px;
              font-size: 25px;
            }

            p {
              color: #62788e;
              font-size: 14px;
              line-height: 1.8;
            }

            .retry-button {
              display: inline-block;
              margin-top: 20px;
              padding: 13px 32px;
              border-radius: 8px;
              background: #1261c9;
              color: #ffffff;
              text-decoration: none;
              font-size: 14px;
              font-weight: 700;
            }

            .footer {
              margin-top: 30px;
              font-size: 12px;
              color: #8295a8;
            }
          </style>
        </head>

        <body>
          <main class="error-card">
            <span class="status">SERVICE UNAVAILABLE</span>

            <h1>Unable to Connect to Server</h1>

            <p>
              The server is temporarily unavailable.
              Please try again shortly.
            </p>

            <p>
              Your session cookie has been preserved.
              You do not need to sign in again if your
              session is still valid.
            </p>

            <a class="retry-button" href="">
              Try Again
            </a>

            <div class="footer">
              SkyHub Aviation Academy · Admin Workspace
            </div>
          </main>
        </body>
      </html>`,
      {
        status: 503,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store, max-age=0",
          "Retry-After": "10",
        },
      }
    );
  }

  // STEP 5: Deny access if the session is
  // confirmed invalid, expired, revoked, or unauthorized.
  if (result.status === "invalid") {
    const loginUrl = new URL(
      "/admin/login",
      request.url
    );

    const response = NextResponse.redirect(loginUrl);

    // Remove the invalid Next.js refresh cookie.
    response.cookies.delete(REFRESH_COOKIE_NAME);

    return response;
  }

  // STEP 6: Session and admin role are valid.
  // Allow the dashboard request to continue.
  return NextResponse.next();
}

// Apply only to the Admin Dashboard and its subroutes.
export const config = {
  matcher: ["/admin/dashboard/:path*"],
};
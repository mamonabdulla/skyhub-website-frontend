"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import styles from "./login.module.css";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001"
).replace(/\/$/, "");

type AdminRole = "SUPER_ADMIN" | "ADMIN" | "STAFF";

type LoginResponse = {
  accessToken?: string;
};

type SessionResponse = {
  user?: {
    id: string;
    email: string;
    name: string;
    role?: string | null;
  };
  role?: string | null;
  permissions?: string[];
};

const ADMIN_ROLES: AdminRole[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "STAFF",
];

function isAdminRole(role: unknown): role is AdminRole {
  return (
    typeof role === "string" &&
    ADMIN_ROLES.includes(role as AdminRole)
  );
}

export default function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (isLoading) return;

    setMessage("");
    setLoginSuccess(false);
    setIsLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const email = String(
      formData.get("email") || ""
    ).trim();

    const password = String(
      formData.get("password") || ""
    );

    try {
      // STEP 1: LOGIN THROUGH NEXT.JS SERVER API
      const loginResponse = await fetch(
        "/api/admin/auth/login",
        {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
          cache: "no-store",
        }
      );

      if (!loginResponse.ok) {
        if (loginResponse.status === 401) {
          throw new Error(
            "Invalid credentials or email not verified."
          );
        }

        if (loginResponse.status === 429) {
          throw new Error(
            "Too many login attempts. Please try again later."
          );
        }

        if (loginResponse.status === 403) {
          throw new Error(
            "Login request was not allowed."
          );
        }

        throw new Error(
          "Login failed. Please try again."
        );
      }

      const loginData: LoginResponse =
        await loginResponse.json();

      if (!loginData.accessToken) {
        throw new Error(
          "Invalid login response from server."
        );
      }

      // STEP 2: VERIFY CURRENT USER ROLE
      const sessionResponse = await fetch(
        `${API_URL}/auth/session`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${loginData.accessToken}`,
          },
          cache: "no-store",
        }
      );

      if (!sessionResponse.ok) {
        throw new Error(
          "Unable to verify your account session."
        );
      }

      const sessionData: SessionResponse =
        await sessionResponse.json();

      const role =
        sessionData.user?.role ??
        sessionData.role ??
        null;

      // STEP 3: ALLOW ONLY AUTHORIZED ADMIN ROLES
      if (!isAdminRole(role)) {
        throw new Error(
          "You are not authorized to access the Admin Portal."
        );
      }

      // STORE ACCESS TOKEN FOR CURRENT BROWSER TAB
      sessionStorage.setItem(
        "skyhub_admin_access_token",
        loginData.accessToken
      );

      // REMOVE ANY LEGACY REFRESH TOKEN
      sessionStorage.removeItem(
        "skyhub_admin_refresh_token"
      );

      setLoginSuccess(true);

      setMessage(
        `Login successful! Your role is ${role}. Redirecting to dashboard...`
      );

      // STEP 4: RELIABLE DASHBOARD REDIRECT
      // Full navigation lets Next.js server validate
      // the newly created refresh cookie.
      window.location.replace("/admin/dashboard");

      return;
    } catch (error) {
      sessionStorage.removeItem(
        "skyhub_admin_access_token"
      );

      sessionStorage.removeItem(
        "skyhub_admin_refresh_token"
      );

      setLoginSuccess(false);

      if (error instanceof TypeError) {
        setMessage(
          "Unable to connect to the authentication server."
        );
      } else {
        setMessage(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <section className={styles.brandPanel}>
          <a href="/" className={styles.brand}>
            <img
              src="/logos/skyhub_logo.webp"
              alt="SkyHub Aviation Academy"
              className={styles.logo}
            />
          </a>

          <div className={styles.brandContent}>
            <div className={styles.eyebrow}>
              SKYHUB ADMIN PORTAL
            </div>

            <h1>
              One Platform.
              <br />
              <span>Smarter Management.</span>
            </h1>

            <p>
              A dedicated workspace to manage SkyHub
              Aviation Academy&apos;s operations with
              confidence and efficiency.
            </p>

            <div className={styles.brandFeatures}>
              <span>Secure Access</span>
              <span>Centralized Management</span>
            </div>
          </div>

          <p className={styles.brandFooter}>
            © 2026 SkyHub Aviation Academy.
          </p>
        </section>

        <section className={styles.loginPanel}>
          <div className={styles.formWrapper}>
            <div className={styles.mobileBrand}>
              <img
                src="/logos/skyhub_logo.webp"
                alt="SkyHub Aviation Academy"
              />
            </div>

            <div className={styles.welcomeBadge}>
              AUTHORIZED PERSONNEL ONLY
            </div>

            <h2>Welcome Back</h2>

            <p className={styles.subtitle}>
              Sign in to access your Admin Dashboard.
            </p>

            <form
              onSubmit={handleSubmit}
              className={styles.form}
            >
              <div className={styles.field}>
                <label htmlFor="admin-email">
                  Email Address
                </label>

                <input
                  id="admin-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  autoComplete="username"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className={styles.field}>
                <div className={styles.passwordLabel}>
                  <label htmlFor="admin-password">
                    Password
                  </label>

                  {/* FORGOT PASSWORD LINK */}
                  <Link
                    href="/admin/forgot-password"
                    className={styles.forgotPasswordLink}
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className={styles.passwordWrapper}>
                  <input
                    id="admin-password"
                    type={
                      showPassword ? "text" : "password"
                    }
                    name="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={isLoading}
                  />

                  <button
                    type="button"
                    className={styles.togglePassword}
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className={styles.submitButton}
                disabled={isLoading}
              >
                {isLoading ? "Signing In..." : "Sign In"}

                {!isLoading && (
                  <span aria-hidden="true">→</span>
                )}
              </button>

              {message && (
                <p
                  className={styles.message}
                  role="status"
                  aria-live="polite"
                  style={{
                    color: loginSuccess
                      ? "#168657"
                      : "#d9534f",
                  }}
                >
                  {message}
                </p>
              )}
            </form>

            <div className={styles.bottomSection}>
              <span className={styles.lockIcon}>◇</span>
              <p>
                Secure administrative access.
                <br />
                Please use your authorized credentials.
              </p>
            </div>

            <a href="/" className={styles.backLink}>
              ← Back to Website
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
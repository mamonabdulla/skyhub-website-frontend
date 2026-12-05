"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";

import styles from "../login/login.module.css";

const SUCCESS_MESSAGE =
  "If an eligible account exists, a password reset email will be sent.";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const submittingRef = useRef(false);

  // ========================================
  // SEND PASSWORD RESET REQUEST
  // ========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submittingRef.current || isSuccess) {
      return;
    }

    setMessage("");
    setIsSuccess(false);

    const normalizedEmail = email.trim();

    // ========================================
    // EMAIL VALIDATION
    // ========================================

    if (
      !normalizedEmail ||
      normalizedEmail.length > 180 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail
      )
    ) {
      setMessage("Please enter a valid email address.");
      return;
    }

    submittingRef.current = true;
    setIsLoading(true);

    try {
      // ========================================
      // CALL NEXT.JS SERVER API
      // ========================================

      const response = await fetch(
        "/api/admin/auth/forgot-password",
        {
          method: "POST",

          credentials: "same-origin",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: normalizedEmail,
          }),

          cache: "no-store",

          signal: AbortSignal.timeout(35000),
        }
      );

      // ========================================
      // HANDLE API ERRORS
      // ========================================

      if (response.status === 429) {
        throw new Error(
          "Too many requests. Please try again later."
        );
      }

      if (response.status === 400) {
        throw new Error(
          "Please enter a valid email address."
        );
      }

      if (response.status === 403) {
        throw new Error(
          "This request was not allowed."
        );
      }

      if (!response.ok) {
        throw new Error(
          "Unable to process your request. Please try again later."
        );
      }

      // ========================================
      // GENERIC SUCCESS RESPONSE
      // ========================================

      setIsSuccess(true);
      setMessage(SUCCESS_MESSAGE);

    } catch (error) {
      setIsSuccess(false);

      if (error instanceof TypeError) {
        setMessage(
          "Unable to connect to the authentication server."
        );
      } else if (
        error instanceof Error &&
        (
          error.name === "TimeoutError" ||
          error.name === "AbortError"
        )
      ) {
        setMessage(
          "The request timed out. Please check your email before trying again."
        );
      } else {
        setMessage(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again."
        );
      }
    } finally {
      submittingRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>

        {/* ========================================
            LEFT BRAND PANEL
        ======================================== */}

        <section className={styles.brandPanel}>
          <Link href="/" className={styles.brand}>
            <img
              src="/logos/skyhub_logo.webp"
              alt="SkyHub Aviation Academy"
              className={styles.logo}
            />
          </Link>

          <div className={styles.brandContent}>
            <div className={styles.eyebrow}>
              SKYHUB ADMIN PORTAL
            </div>

            <h1>
              Secure Access.
              <br />
              <span>Seamless Recovery.</span>
            </h1>

            <p>
              Regain access to your administrative
              workspace through our secure password
              recovery system.
            </p>

            <div className={styles.brandFeatures}>
              <span>Secure Recovery</span>
              <span>Protected Account</span>
            </div>
          </div>

          <p className={styles.brandFooter}>
            © 2026 SkyHub Aviation Academy.
          </p>
        </section>

        {/* ========================================
            RIGHT FORM PANEL
        ======================================== */}

        <section className={styles.loginPanel}>
          <div className={styles.formWrapper}>

            <div className={styles.mobileBrand}>
              <img
                src="/logos/skyhub_logo.webp"
                alt="SkyHub Aviation Academy"
              />
            </div>

            <div className={styles.welcomeBadge}>
              SECURE ACCOUNT RECOVERY
            </div>

            <h2>
              {isSuccess
                ? "Check Your Email"
                : "Forgot Password?"}
            </h2>

            <p className={styles.subtitle}>
              {isSuccess
                ? "Check your inbox and spam folder for password recovery instructions."
                : "Enter your registered email address to request a secure password reset link."}
            </p>

            {/* ========================================
                FORGOT PASSWORD FORM
            ======================================== */}

            <form
              onSubmit={handleSubmit}
              className={styles.form}
            >
              <div className={styles.field}>
                <label htmlFor="recovery-email">
                  Email Address
                </label>

                <input
                  id="recovery-email"
                  type="email"
                  name="email"
                  placeholder="Enter your registered email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  maxLength={180}
                  required
                  disabled={isLoading || isSuccess}
                />
              </div>

              {!isSuccess && (
                <button
                  type="submit"
                  className={styles.submitButton}
                  disabled={isLoading}
                >
                  {isLoading
                    ? "Sending Request..."
                    : "Send Reset Link"}

                  {!isLoading && (
                    <span aria-hidden="true">→</span>
                  )}
                </button>
              )}

              {/* STATUS MESSAGE */}

              {message && (
                <p
                  className={styles.message}
                  role="status"
                  aria-live="polite"
                  style={{
                    color: isSuccess
                      ? "#168657"
                      : "#d9534f",

                    ...(isSuccess
                      ? {
                          background: "#eaf8ef",
                          border: "1px solid #ccebd8",
                        }
                      : {}),
                  }}
                >
                  {message}
                </p>
              )}

              {/* BACK TO LOGIN AFTER SUCCESS */}

              {isSuccess && (
                <Link
                  href="/admin/login"
                  className={styles.submitButton}
                  style={{
                    textDecoration: "none",
                  }}
                >
                  Back to Login
                  <span aria-hidden="true">→</span>
                </Link>
              )}

            </form>

            {/* ========================================
                SECURITY INFORMATION
            ======================================== */}

            <div className={styles.bottomSection}>
              <span
                className={styles.lockIcon}
                aria-hidden="true"
              >
                ◇
              </span>

              <p>
                Secure password recovery.
                <br />
                Reset links expire after 15 minutes.
              </p>
            </div>

            {!isSuccess && (
              <Link
                href="/admin/login"
                className={styles.backLink}
              >
                ← Back to Login
              </Link>
            )}

          </div>
        </section>

      </div>
    </main>
  );
}
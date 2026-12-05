"use client";

import Link from "next/link";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import styles from "../login/login.module.css";

// ========================================
// PASSWORD REQUIREMENTS
// ========================================

function getPasswordRequirements(password: string) {
  return [
    {
      label: "At least 8 characters",
      valid: Array.from(password).length >= 8,
    },
    {
      label: "One uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter",
      valid: /[a-z]/.test(password),
    },
    {
      label: "One number",
      valid: /[0-9]/.test(password),
    },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9\s]/.test(password),
    },
    {
      label: "Maximum 72 bytes",
      valid:
        password.length > 0 &&
        new TextEncoder().encode(password).length <= 72,
    },
  ];
}

// ========================================
// RESET PASSWORD PAGE
// ========================================

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");

  const [isTokenReady, setIsTokenReady] =
    useState(false);

  const tokenInitializedRef = useRef(false);

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [message, setMessage] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [isSuccess, setIsSuccess] = useState(false);

  const submittingRef = useRef(false);

  // ========================================
  // SECURE RESET TOKEN INITIALIZATION
  // ========================================

  useEffect(() => {
    // Prevent duplicate initialization in React Strict Mode.
    if (tokenInitializedRef.current) {
      return;
    }

    tokenInitializedRef.current = true;

    const currentUrl = new URL(window.location.href);

    // NEW FORMAT:
    // /admin/reset-password#token=...

    const fragmentParams = new URLSearchParams(
      currentUrl.hash.slice(1)
    );

    const fragmentToken =
      fragmentParams.get("token");

    // LEGACY FORMAT:
    // /admin/reset-password?token=...

    const queryToken =
      currentUrl.searchParams.get("token");

    const receivedToken =
      fragmentToken ?? queryToken ?? "";

    const hasConflictingTokens =
      fragmentToken !== null &&
      queryToken !== null &&
      fragmentToken !== queryToken;

    const hasDuplicateTokens =
      fragmentParams.getAll("token").length > 1 ||
      currentUrl.searchParams.getAll("token").length > 1;

    // Remove sensitive information from the visible URL.
    window.history.replaceState(
      window.history.state,
      "",
      "/admin/reset-password"
    );

    // Keep the valid token only in React state.
    if (
      !hasConflictingTokens &&
      !hasDuplicateTokens &&
      /^[a-f0-9]{64}$/.test(receivedToken)
    ) {
      setToken(receivedToken);
    } else {
      setToken("");
    }

    setIsTokenReady(true);
  }, []);

  const isTokenValid =
    /^[a-f0-9]{64}$/.test(token);

  // ========================================
  // PASSWORD VALIDATION
  // ========================================

  const requirements =
    getPasswordRequirements(newPassword);

  const isPasswordValid = requirements.every(
    (requirement) => requirement.valid
  );

  const passwordsMatch =
    confirmPassword.length > 0 &&
    newPassword === confirmPassword;

  const completedRequirements = requirements.filter(
    (requirement) => requirement.valid
  ).length;

  const strengthPercentage =
    (completedRequirements / requirements.length) * 100;

  const strengthLabel =
    newPassword.length === 0
      ? "Enter a new password"
      : isPasswordValid
        ? "Requirements met"
        : "Requirements incomplete";

  const strengthColor =
    newPassword.length === 0
      ? "#78879a"
      : isPasswordValid
        ? "#168657"
        : completedRequirements >= 4
          ? "#d97706"
          : "#d9534f";

  // ========================================
  // RESET PASSWORD REQUEST
  // ========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      submittingRef.current ||
      isSuccess ||
      !isTokenReady
    ) {
      return;
    }

    setMessage("");

    // VALIDATE RESET TOKEN

    if (!isTokenValid) {
      setMessage(
        "Invalid password reset link. Please request a new link."
      );

      return;
    }

    // VALIDATE NEW PASSWORD

    if (!isPasswordValid) {
      setMessage(
        "Please fulfill all password requirements."
      );

      return;
    }

    // VALIDATE PASSWORD CONFIRMATION

    if (!passwordsMatch) {
      setMessage("Passwords do not match.");

      return;
    }

    submittingRef.current = true;
    setIsLoading(true);

    try {
      // CALL NEXT.JS SERVER API

      const response = await fetch(
        "/api/admin/auth/reset-password",
        {
          method: "POST",

          credentials: "same-origin",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            token,
            newPassword,
            confirmPassword,
          }),

          cache: "no-store",

          referrerPolicy: "no-referrer",

          signal: AbortSignal.timeout(35000),
        }
      );

      const data: unknown = await response
        .json()
        .catch(() => null);

      // HANDLE RATE LIMITING

      if (response.status === 429) {
        throw new Error(
          "Too many attempts. Please try again later."
        );
      }

      // HANDLE FORBIDDEN REQUEST

      if (response.status === 403) {
        throw new Error(
          "This request was not allowed."
        );
      }

      // HANDLE API ERRORS

      if (!response.ok) {
        if (
          response.status === 400 &&
          data &&
          typeof data === "object" &&
          "message" in data &&
          typeof data.message === "string"
        ) {
          throw new Error(data.message);
        }

        throw new Error(
          "Unable to reset your password. Please try signing in with your new password before requesting another reset link."
        );
      }

      // ========================================
      // SUCCESSFUL PASSWORD RESET
      // ========================================

      setIsSuccess(true);

      // Clear sensitive values from component state.
      setToken("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);

      setMessage(
        "Your password has been reset successfully. Please sign in with your new password."
      );

      // REMOVE OLD BROWSER AUTH TOKENS

      try {
        sessionStorage.removeItem(
          "skyhub_admin_access_token"
        );

        sessionStorage.removeItem(
          "skyhub_admin_refresh_token"
        );
      } catch {
        // Browser storage failure must not change
        // the successful password reset result.
      }

    } catch (error) {
      if (
        error instanceof Error &&
        (
          error.name === "TimeoutError" ||
          error.name === "AbortError"
        )
      ) {
        setMessage(
          "The request timed out. Try signing in with your new password before requesting another reset link."
        );
      } else if (error instanceof TypeError) {
        setMessage(
          "Unable to confirm the password reset. Check your connection and try signing in before requesting a new link."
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

  // ========================================
  // TOKEN INITIALIZATION LOADING STATE
  // ========================================

  if (!isTokenReady) {
    return (
      <main className={styles.page}>
        <p
          role="status"
          style={{
            color: "#1768cc",
            fontSize: "14px",
            fontWeight: 600,
          }}
        >
          Loading secure password reset...
        </p>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>

        {/* ========================================
            LEFT BRAND PANEL
        ======================================== */}

        <section className={styles.brandPanel}>

          <a
            href="/"
            className={styles.brand}
            referrerPolicy="no-referrer"
          >
            <img
              src="/logos/skyhub_logo.webp"
              alt="SkyHub Aviation Academy"
              className={styles.logo}
              referrerPolicy="no-referrer"
            />
          </a>

          <div className={styles.brandContent}>

            <div className={styles.eyebrow}>
              SKYHUB ADMIN PORTAL
            </div>

            <h1>
              Renew Access.
              <br />
              <span>Stay Protected.</span>
            </h1>

            <p>
              Create a new, secure password to regain
              access to your administrative workspace.
            </p>

            <div className={styles.brandFeatures}>
              <span>Secure Authentication</span>
              <span>Account Protection</span>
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
                referrerPolicy="no-referrer"
              />
            </div>

            <div className={styles.welcomeBadge}>
              SECURE PASSWORD RESET
            </div>

            <h2>
              {isSuccess
                ? "Password Updated"
                : "Reset Password"}
            </h2>

            <p className={styles.subtitle}>
              {isSuccess
                ? "Your account password has been updated successfully."
                : "Create a new password for your admin account."}
            </p>

            {/* ========================================
                SUCCESS STATE
            ======================================== */}

            {isSuccess ? (
              <div className={styles.form}>

                <p
                  className={styles.message}
                  role="status"
                  aria-live="polite"
                  style={{
                    color: "#168657",
                    background: "#eaf8ef",
                    border: "1px solid #ccebd8",
                  }}
                >
                  {message}
                </p>

                <a
                  href="/admin/login"
                  className={styles.submitButton}
                  referrerPolicy="no-referrer"
                  style={{
                    textDecoration: "none",
                  }}
                >
                  Sign In Now
                  <span aria-hidden="true">→</span>
                </a>

              </div>

            ) : !isTokenValid ? (

              /* ========================================
                 INVALID TOKEN STATE
              ======================================== */

              <div className={styles.form}>

                <p
                  className={styles.message}
                  role="alert"
                  style={{
                    color: "#d9534f",
                  }}
                >
                  Invalid or missing password reset link.
                  Please request a new password reset link.
                </p>

                <Link
                  href="/admin/forgot-password"
                  className={styles.submitButton}
                  referrerPolicy="no-referrer"
                  style={{
                    textDecoration: "none",
                  }}
                >
                  Request New Link
                  <span aria-hidden="true">→</span>
                </Link>

              </div>

            ) : (

              /* ========================================
                 RESET PASSWORD FORM
              ======================================== */

              <form
                onSubmit={handleSubmit}
                className={styles.form}
              >

                {/* NEW PASSWORD */}

                <div className={styles.field}>

                  <label htmlFor="new-password">
                    New Password
                  </label>

                  <div className={styles.passwordWrapper}>

                    <input
                      id="new-password"
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      name="newPassword"
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(event) =>
                        setNewPassword(event.target.value)
                      }
                      maxLength={72}
                      required
                      disabled={isLoading}
                    />

                    <button
                      type="button"
                      className={styles.togglePassword}
                      onClick={() =>
                        setShowPassword((previous) =>
                          !previous
                        )
                      }
                      aria-label={
                        showPassword
                          ? "Hide new password"
                          : "Show new password"
                      }
                      disabled={isLoading}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>

                  </div>

                </div>

                {/* ========================================
                    PASSWORD REQUIREMENTS
                ======================================== */}

                <div
                  style={{
                    padding: "14px",
                    borderRadius: "9px",
                    background: "rgba(232, 241, 252, 0.65)",
                    border: "1px solid #dce5f0",
                  }}
                >

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "10px",
                      marginBottom: "9px",
                      fontSize: "11px",
                      fontWeight: 700,
                      color: "#243a55",
                    }}
                  >
                    <span>Password Requirements</span>

                    <span
                      style={{
                        color: strengthColor,
                      }}
                    >
                      {strengthLabel}
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-label="Password requirements met"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(
                      strengthPercentage
                    )}
                    style={{
                      width: "100%",
                      height: "5px",
                      borderRadius: "10px",
                      background: "#dce5f0",
                      overflow: "hidden",
                      marginBottom: "13px",
                    }}
                  >

                    <div
                      style={{
                        height: "100%",
                        width: `${strengthPercentage}%`,
                        background: strengthColor,
                        borderRadius: "10px",
                        transition: "width 180ms ease",
                      }}
                    />

                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr",
                      gap: "6px",
                    }}
                  >

                    {requirements.map((requirement) => (
                      <div
                        key={requirement.label}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          fontSize: "11px",
                          lineHeight: 1.5,
                          color: requirement.valid
                            ? "#168657"
                            : "#78879a",
                        }}
                      >

                        <span
                          aria-hidden="true"
                          style={{
                            width: "13px",
                            fontWeight: 700,
                          }}
                        >
                          {requirement.valid ? "✓" : "○"}
                        </span>

                        <span>
                          {requirement.label}
                          {" — "}
                          {requirement.valid
                            ? "Met"
                            : "Not met"}
                        </span>

                      </div>
                    ))}

                  </div>

                </div>

                {/* CONFIRM PASSWORD */}

                <div className={styles.field}>

                  <label htmlFor="confirm-password">
                    Confirm Password
                  </label>

                  <div className={styles.passwordWrapper}>

                    <input
                      id="confirm-password"
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      name="confirmPassword"
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(
                          event.target.value
                        )
                      }
                      maxLength={72}
                      required
                      disabled={isLoading}
                    />

                    <button
                      type="button"
                      className={styles.togglePassword}
                      onClick={() =>
                        setShowConfirmPassword(
                          (previous) => !previous
                        )
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      disabled={isLoading}
                    >
                      {showConfirmPassword
                        ? "Hide"
                        : "Show"}
                    </button>

                  </div>

                  {confirmPassword && (
                    <span
                      style={{
                        fontSize: "11px",
                        color: passwordsMatch
                          ? "#168657"
                          : "#d9534f",
                      }}
                    >
                      {passwordsMatch
                        ? "✓ Passwords match"
                        : "Passwords do not match"}
                    </span>
                  )}

                </div>

                {/* RESET PASSWORD BUTTON */}

                <button
                  type="submit"
                  className={styles.submitButton}
                  disabled={
                    isLoading ||
                    !isTokenValid ||
                    !isPasswordValid ||
                    !passwordsMatch
                  }
                >
                  {isLoading
                    ? "Resetting Password..."
                    : "Reset Password"}

                  {!isLoading && (
                    <span aria-hidden="true">→</span>
                  )}
                </button>

                {/* STATUS MESSAGE */}

                {message && (
                  <p
                    className={styles.message}
                    role="alert"
                    style={{
                      color: "#d9534f",
                    }}
                  >
                    {message}
                  </p>
                )}

                <Link
                  href="/admin/forgot-password"
                  className={styles.backLink}
                  referrerPolicy="no-referrer"
                  style={{
                    marginTop: 0,
                  }}
                >
                  Reset link expired? Request a new one
                </Link>

              </form>
            )}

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
                Your password is securely protected.
                <br />
                Existing sessions are revoked after reset.
              </p>

            </div>

            {!isSuccess && (
              <Link
                href="/admin/login"
                className={styles.backLink}
                referrerPolicy="no-referrer"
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
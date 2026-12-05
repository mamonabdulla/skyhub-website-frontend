
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./verify-email.module.css";

type VerificationStatus =
  | "loading"
  | "success"
  | "expired"
  | "invalid"
  | "error";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
).replace(/\/$/, "");

export default function VerifyEmailPage() {
  const [status, setStatus] =
    useState<VerificationStatus>("loading");

  const requestStarted = useRef(false);

  useEffect(() => {
    if (requestStarted.current) return;
    requestStarted.current = true;

    const token = new URLSearchParams(
      window.location.search
    ).get("token");

    if (!token) {
      setStatus("invalid");
      return;
    }

    async function verifyEmail() {
      try {
        const response = await fetch(
          `${API_URL}/auth/verify-email?token=${encodeURIComponent(token!)}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (
          response.ok &&
          data.message === "Email verified successfully"
        ) {
          setStatus("success");
        } else if (
          data.message === "Verification token expired"
        ) {
          setStatus("expired");
        } else if (
          data.message === "Invalid verification token"
        ) {
          setStatus("invalid");
        } else {
          setStatus("error");
        }
      } catch {
        setStatus("error");
      }
    }

    verifyEmail();
  }, []);

  const content = {
    loading: {
      icon: "◌",
      title: "Verifying Your Email",
      description:
        "Please wait while we verify your email address.",
    },
    success: {
      icon: "✓",
      title: "Email Verified!",
      description:
        "Your email address has been successfully verified. You can now sign in to your account.",
    },
    expired: {
      icon: "!",
      title: "Verification Link Expired",
      description:
        "This verification link has expired. Please request a new verification email.",
    },
    invalid: {
      icon: "!",
      title: "Invalid Verification Link",
      description:
        "This verification link is invalid or has already been used.",
    },
    error: {
      icon: "!",
      title: "Something Went Wrong",
      description:
        "We couldn't complete your verification. Please try again.",
    },
  }[status];

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <Link href="/" className={styles.logoLink}>
          <img
            src="/logos/skyhub_logo.webp"
            alt="SkyHub Aviation Academy"
            className={styles.logo}
          />
        </Link>

        <div className={styles.badge}>
          SKYHUB AVIATION ACADEMY
        </div>

        <div
          className={`${styles.statusIcon} ${
            status === "success"
              ? styles.success
              : status === "loading"
                ? styles.loading
                : styles.failed
          }`}
          aria-hidden="true"
        >
          {content.icon}
        </div>

        <div aria-live="polite" role="status">
          <h1>{content.title}</h1>
          <p className={styles.description}>
            {content.description}
          </p>
        </div>

        {status === "success" && (
          <Link
            href="/admin/login"
            className={styles.primaryButton}
          >
            Continue to Login
            <span aria-hidden="true">→</span>
          </Link>
        )}

        {(status === "expired" ||
          status === "invalid") && (
          <Link
            href="/admin/login"
            className={styles.primaryButton}
          >
            Back to Login
            <span aria-hidden="true">→</span>
          </Link>
        )}

        {status === "error" && (
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        )}

        <div className={styles.footer}>
          <span className={styles.lock}>◆</span>
          Secure Email Verification
        </div>

        <Link href="/" className={styles.backLink}>
          ← Back to Website
        </Link>
      </div>
    </main>
  );
}

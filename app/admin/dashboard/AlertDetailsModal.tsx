"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import Link from "next/link";

import { authenticatedFetch } from "../lib/admin-auth";

import css from "./alert-details.module.css";

// =========================================
// TYPES
// =========================================

export type AlertDetailsType =
  | "pending-admissions"
  | "accounts-with-due";

type PendingAdmission = {
  id: string;
  applicationId: string;
  fullName: string;
  preferredCourse: string | null;
  status: string;
  createdAt: string;
};

type DueAccount = {
  accountId: string;
  enrollmentId: string;
  studentUuid: string;
  studentId: string;
  fullName: string;
  courseName: string;
  courseCode: string;
  batchCode: string;
  enrollmentStatus: string;
  courseFee: string;
  discountAmount: string;
  netPayable: string;
  totalPaid: string;
  totalRefunded: string;
  netPaid: string;
  outstandingFees: string;
};

type PendingResponse = {
  total: number;
  items: PendingAdmission[];
};

type DueResponse = {
  total: number;
  totalOutstandingFees: string;
  items: DueAccount[];
};

type AlertResult =
  | {
      type: "pending-admissions";
      data: PendingResponse;
    }
  | {
      type: "accounts-with-due";
      data: DueResponse;
    };

// =========================================
// FORMATTERS
// =========================================

function formatMoney(value: string) {
  const negative = value.startsWith("-");

  const absolute = negative
    ? value.slice(1)
    : value;

  const [whole, fraction = "00"] =
    absolute.split(".");

  return `${negative ? "-" : ""}৳${whole.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  )}.${fraction.padEnd(2, "0")}`;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatStatus(value: string) {
  if (value === "COUNSELING") {
    return "Under Review";
  }

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) =>
      part.charAt(0).toUpperCase()
    )
    .join("");
}

// =========================================
// MAIN MODAL
// =========================================

export default function AlertDetailsModal({
  type,
  onClose,
}: {
  type: AlertDetailsType;
  onClose: () => void;
}) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const [result, setResult] =
    useState<AlertResult | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [reload, setReload] =
    useState(0);

  const isPending =
    type === "pending-admissions";

  // =========================================
  // OPEN MODAL & LOCK BACKGROUND SCROLL
  // =========================================

  useEffect(() => {
    const dialog = dialogRef.current;

    const previousOverflow =
      document.body.style.overflow;

    const previousFocus =
      document.activeElement;

    document.body.style.overflow = "hidden";

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }

      document.body.style.overflow =
        previousOverflow;

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, []);

  // =========================================
  // FETCH ALERT DETAILS
  // =========================================

  useEffect(() => {
    const controller =
      new AbortController();

    async function loadDetails() {
      setLoading(true);
      setError("");
      setResult(null);

      try {
        const response =
          await authenticatedFetch(
            `/dashboard/alerts/${type}`,
            {
              method: "GET",
              signal: controller.signal,
              cache: "no-store",
            }
          );

        if (response.status === 401) {
          throw new Error(
            "Your session has expired. Please sign in again."
          );
        }

        if (response.status === 403) {
          throw new Error(
            "You do not have permission to view these details."
          );
        }

        if (!response.ok) {
          throw new Error(
            `Unable to load details (${response.status}).`
          );
        }

        const data = await response.json();

        if (
          !data ||
          typeof data.total !== "number" ||
          !Array.isArray(data.items)
        ) {
          throw new Error(
            "Invalid response from dashboard API."
          );
        }

        if (
          type === "accounts-with-due" &&
          typeof data.totalOutstandingFees !== "string"
        ) {
          throw new Error(
            "Outstanding fee information is unavailable."
          );
        }

        if (!controller.signal.aborted) {
          if (type === "pending-admissions") {
            setResult({
              type,
              data: data as PendingResponse,
            });
          } else {
            setResult({
              type,
              data: data as DueResponse,
            });
          }
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load details."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadDetails();

    return () => {
      controller.abort();
    };
  }, [type, reload]);

  // =========================================
  // SEARCH FILTER
  // =========================================

  const query = search.trim().toLowerCase();

  const pendingItems =
    result?.type === "pending-admissions"
      ? result.data.items.filter((item) =>
          [
            item.fullName,
            item.applicationId,
            item.preferredCourse ?? "",
            formatStatus(item.status),
          ]
            .join(" ")
            .toLowerCase()
            .includes(query)
        )
      : [];

  const dueItems =
    result?.type === "accounts-with-due"
      ? result.data.items.filter((item) =>
          [
            item.fullName,
            item.studentId,
            item.courseName,
            item.courseCode,
            item.batchCode,
          ]
            .join(" ")
            .toLowerCase()
            .includes(query)
        )
      : [];

  const total =
    result?.data.total ?? 0;

  const filteredTotal = isPending
    ? pendingItems.length
    : dueItems.length;

  // =========================================
  // RENDER MODAL
  // =========================================

  return (
    <dialog
      ref={dialogRef}
      className={css.dialog}
      aria-labelledby="alert-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget
        ) {
          const rect =
            event.currentTarget.getBoundingClientRect();

          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          ) {
            onClose();
          }
        }
      }}
    >
      {/* HEADER */}

      <header
        className={css.header}
        data-type={type}
      >
        <div className={css.headerIdentity}>
          <div className={css.headerIcon}>
            {isPending ? (
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect
                  x="5"
                  y="4"
                  width="14"
                  height="17"
                  rx="2"
                />
                <rect
                  x="9"
                  y="2"
                  width="6"
                  height="4"
                  rx="1"
                />
                <path d="M9 11h6M9 15h6" />
              </svg>
            ) : (
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect
                  x="3"
                  y="5"
                  width="18"
                  height="15"
                  rx="3"
                />
                <path d="M3 8V5l14-3M21 11h-6a2 2 0 0 0 0 4h6" />
              </svg>
            )}
          </div>

          <div>
            <span className={css.eyebrow}>
              SKYHUB INTELLIGENCE
            </span>

            <h2 id="alert-details-title">
              {isPending
                ? "Pending Admissions"
                : "Outstanding Fee Accounts"}
            </h2>

            <p>
              {isPending
                ? "Applications requiring admission follow-up."
                : "Student-wise outstanding course fees."}
            </p>
          </div>
        </div>

        <button
          type="button"
          className={css.closeButton}
          aria-label="Close details"
          onClick={onClose}
          autoFocus
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </header>

      {/* SCROLLABLE BODY */}

      <div className={css.body}>
        {/* LOADING */}

        {loading && (
          <div
            className={css.state}
            role="status"
          >
            <span className={css.spinner} />

            <strong>Loading details...</strong>

            <p>
              Retrieving the latest information.
            </p>
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div
            className={css.errorState}
            role="alert"
          >
            <strong>
              Unable to load details
            </strong>

            <p>{error}</p>

            <button
              type="button"
              className={css.primaryButton}
              onClick={() =>
                setReload((value) => value + 1)
              }
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && result && (
          <>
            {/* SUMMARY */}

            <div
              className={css.summaryGrid}
              data-type={type}
            >
              <div className={css.summaryCard}>
                <span>
                  {isPending
                    ? "Pending Applications"
                    : "Accounts With Due"}
                </span>

                <strong>{total}</strong>

                <small>
                  {isPending
                    ? "Requiring follow-up"
                    : "Outstanding fee accounts"}
                </small>
              </div>

              {result.type === "accounts-with-due" && (
                <div
                  className={`${css.summaryCard} ${css.dueSummary}`}
                >
                  <span>Total Outstanding</span>

                  <strong>
                    {formatMoney(
                      result.data.totalOutstandingFees
                    )}
                  </strong>

                  <small>
                    Remaining payable balance
                  </small>
                </div>
              )}
            </div>

            {/* SEARCH */}

            {total > 0 && (
              <div className={css.searchRow}>
                <div className={css.searchBox}>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <circle
                      cx="11"
                      cy="11"
                      r="7"
                    />
                    <path d="m16 16 5 5" />
                  </svg>

                  <input
                    type="search"
                    aria-label="Search alert details"
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder={
                      isPending
                        ? "Search applicant, ID or course..."
                        : "Search student, ID, course or batch..."
                    }
                  />
                </div>

                <span className={css.resultCount}>
                  {filteredTotal} of {total} records
                </span>
              </div>
            )}

            {/* EMPTY STATE */}

            {filteredTotal === 0 && (
              <div className={css.state}>
                <div className={css.emptyIcon}>
                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                    />
                    <path d="m8 12 3 3 5-6" />
                  </svg>
                </div>

                <strong>
                  {query
                    ? "No matching records"
                    : "All Clear"}
                </strong>

                <p>
                  {query
                    ? "Try searching with another keyword."
                    : isPending
                    ? "No pending admission applications."
                    : "No outstanding fee accounts."}
                </p>
              </div>
            )}

            {/* PENDING ADMISSIONS */}

            {isPending &&
              pendingItems.length > 0 && (
                <div className={css.tableWrap}>
                  <table className={css.table}>
                    <thead>
                      <tr>
                        <th>Applicant</th>
                        <th>Preferred Course</th>
                        <th>Applied On</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {pendingItems.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className={css.person}>
                              <div className={css.avatar}>
                                {initials(item.fullName)}
                              </div>

                              <div>
                                <strong>
                                  {item.fullName}
                                </strong>

                                <small>
                                  {item.applicationId}
                                </small>
                              </div>
                            </div>
                          </td>

                          <td>
                            {item.preferredCourse ||
                              "Not selected"}
                          </td>

                          <td>
                            {formatDate(item.createdAt)}
                          </td>

                          <td>
                            <span className={css.pendingStatus}>
                              <i />
                              {formatStatus(item.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            {/* OUTSTANDING FEE ACCOUNTS */}

            {!isPending &&
              dueItems.length > 0 && (
                <div className={css.dueList}>
                  {dueItems.map((item) => (
                    <article
                      className={css.dueCard}
                      key={item.accountId}
                    >
                      <div className={css.dueCardHeader}>
                        <div className={css.person}>
                          <div className={css.avatar}>
                            {initials(item.fullName)}
                          </div>

                          <div>
                            <strong>
                              {item.fullName}
                            </strong>

                            <small>
                              Student ID: {item.studentId}
                            </small>
                          </div>
                        </div>

                        <div className={css.dueAmount}>
                          <small>Outstanding</small>

                          <strong>
                            {formatMoney(
                              item.outstandingFees
                            )}
                          </strong>
                        </div>
                      </div>

                      <div className={css.courseInfo}>
                        <div>
                          <strong>
                            {item.courseName}
                          </strong>

                          <small>
                            {item.courseCode} · Batch:{" "}
                            {item.batchCode}
                          </small>
                        </div>

                        <span className={css.enrollmentStatus}>
                          {formatStatus(
                            item.enrollmentStatus
                          )}
                        </span>
                      </div>

                      <div className={css.feeGrid}>
                        {[
                          {
                            label: "Course Fee",
                            value: item.courseFee,
                          },
                          {
                            label: "Discount",
                            value: item.discountAmount,
                          },
                          {
                            label: "Net Payable",
                            value: item.netPayable,
                          },
                          {
                            label: "Total Paid",
                            value: item.totalPaid,
                          },
                          {
                            label: "Refunded",
                            value: item.totalRefunded,
                          },
                          {
                            label: "Net Paid",
                            value: item.netPaid,
                          },
                        ].map((fee) => (
                          <div key={fee.label}>
                            <small>{fee.label}</small>

                            <strong>
                              {formatMoney(fee.value)}
                            </strong>
                          </div>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}
          </>
        )}
      </div>

      {/* FOOTER */}

      <footer className={css.footer}>
        <span>
          Information retrieved from academy database.
        </span>

        <div className={css.footerActions}>
          {isPending && (
            <Link
              href="/admin/dashboard/admission-management"
              className={css.primaryButton}
              onClick={onClose}
            >
              Admission Management →
            </Link>
          )}

          <button
            type="button"
            className={css.secondaryButton}
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </footer>
    </dialog>
  );
}
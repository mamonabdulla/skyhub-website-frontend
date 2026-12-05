"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  authenticatedFetch,
  readApiError,
} from "../../lib/admin-auth";

import styles from "./student-finance.module.css";

// =====================================
// TYPES
// =====================================

type PaymentStatus =
  | "UNPAID"
  | "PARTIAL"
  | "PAID"
  | "CREDIT";

type FeeSummary = {
  courseFee: string;
  discountAmount: string;
  netPayable: string;
  totalPaid: string;
  totalRefunded: string;
  netPaid: string;
  outstandingDue: string;
  creditBalance: string;
  paymentStatus: PaymentStatus;
};

type OverallSummary = Omit<
  FeeSummary,
  "paymentStatus"
>;

type FeeTransaction = {
  id: string;
  type: "PAYMENT" | "REFUND";
  amount: string;
  method: string;
  transactionDate: string;
  referenceNumber: string | null;
  remarks: string | null;
  status: "POSTED" | "VOIDED";
  voidReason: string | null;
  createdAt: string;
};

type FeeAccount = {
  id: string;
  courseFee: string;
  discountAmount: string;
  dueDate: string | null;
  remarks: string | null;
  summary: FeeSummary;
  transactions: FeeTransaction[];
};

type FinanceEnrollment = {
  enrollmentId: string;
  enrollmentStatus: string;

  course: {
    id: string;
    name: string;
    code: string;
  };

  batch: {
    id: string;
    batchCode: string;
  };

  feeAccount: FeeAccount | null;
};

type StudentFinanceReport = {
  student: {
    id: string;
    studentId: string;
    fullName: string;
  };

  totalEnrollments: number;
  configuredAccounts: number;
  summary: OverallSummary;
  enrollments: FinanceEnrollment[];
};

type Props = {
  studentId: string;
};

type SummaryKey = keyof OverallSummary;

const SUMMARY_KEYS: SummaryKey[] = [
  "courseFee",
  "discountAmount",
  "netPayable",
  "totalPaid",
  "totalRefunded",
  "netPaid",
  "outstandingDue",
  "creditBalance",
];

// =====================================
// API HELPERS
// =====================================

async function fetchFinanceReport(
  studentId: string
): Promise<StudentFinanceReport> {
  const response = await authenticatedFetch(
    `/finance/students/${studentId}/report`,
    {
      method: "GET",
    }
  );

  if (!response.ok) {
    throw new Error(await readApiError(response));
  }

  return (await response.json()) as StudentFinanceReport;
}

// =====================================
// FORMAT HELPERS
// =====================================

function formatMoney(
  value: string | null | undefined
) {
  if (value === null || value === undefined) {
    return "—";
  }

  const input = String(value);

  if (!/^-?\d+(?:\.\d{1,2})?$/.test(input)) {
    return input;
  }

  const negative = input.startsWith("-");
  const unsigned = negative
    ? input.slice(1)
    : input;

  const [whole, fraction = ""] =
    unsigned.split(".");

  const grouped = whole.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  );

  return `${negative ? "-" : ""}৳${grouped}.${fraction.padEnd(2, "0")}`;
}

function toCents(value: string): bigint {
  const [whole, fraction = ""] =
    value.split(".");

  return (
    BigInt(whole) * BigInt(100) +
    BigInt(fraction.padEnd(2, "0") || "0")
  );
}

function fromCents(value: bigint): string {
  const negative = value < BigInt(0);

  const absolute = negative ? -value : value;

  const whole = absolute / BigInt(100);

  const fraction = (absolute % BigInt(100))
    .toString()
    .padStart(2, "0");

  return `${negative ? "-" : ""}${whole}.${fraction}`;
}

function formatDate(
  value: string | null | undefined
) {
  if (!value) return "—";

  const normalized =
    /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? `${value}T00:00:00+06:00`
      : value;

  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

function friendly(value: string) {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function getStatusClass(status: PaymentStatus) {
  switch (status) {
    case "PAID":
      return styles.paid;
    case "PARTIAL":
      return styles.partial;
    case "CREDIT":
      return styles.credit;
    default:
      return styles.unpaid;
  }
}

// =====================================
// FILTERED FINANCE SUMMARY
// =====================================

function calculateTotals(
  enrollments: FinanceEnrollment[]
): OverallSummary {
  const totals = Object.fromEntries(
    SUMMARY_KEYS.map((key) => [key, BigInt(0)])
  ) as Record<SummaryKey, bigint>;

  for (const enrollment of enrollments) {
    const summary = enrollment.feeAccount?.summary;

    if (!summary) continue;

    for (const key of SUMMARY_KEYS) {
      totals[key] += toCents(summary[key]);
    }
  }

  return Object.fromEntries(
    SUMMARY_KEYS.map((key) => [
      key,
      fromCents(totals[key]),
    ])
  ) as OverallSummary;
}

// =====================================
// STUDENT FINANCE COMPONENT
// =====================================

export default function StudentFinance({
  studentId,
}: Props) {
  const [report, setReport] =
    useState<StudentFinanceReport | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");

  const [expandedId, setExpandedId] =
    useState<string | null>(null);

  // =====================================
  // LOAD FINANCE REPORT
  // =====================================

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      setReport(null);

      try {
        const result =
          await fetchFinanceReport(studentId);

        if (!active) return;

        setReport(result);
      } catch (caught) {
        if (!active) return;

        setError(
          caught instanceof Error
            ? caught.message
            : "Unable to load student finance report."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [studentId, reload]);

  // =====================================
  // COURSE OPTIONS
  // =====================================

  const courseOptions = useMemo(() => {
    if (!report) return [];

    const map = new Map<
      string,
      { id: string; name: string }
    >();

    for (const enrollment of report.enrollments) {
      map.set(enrollment.course.id, {
        id: enrollment.course.id,
        name: enrollment.course.name,
      });
    }

    return Array.from(map.values()).sort(
      (a, b) => a.name.localeCompare(b.name)
    );
  }, [report]);

  // =====================================
  // BATCH OPTIONS
  // =====================================

  const batchOptions = useMemo(() => {
    if (!report) return [];

    const map = new Map<
      string,
      { id: string; name: string }
    >();

    for (const enrollment of report.enrollments) {
      if (
        courseId &&
        enrollment.course.id !== courseId
      ) {
        continue;
      }

      map.set(enrollment.batch.id, {
        id: enrollment.batch.id,
        name: enrollment.batch.batchCode,
      });
    }

    return Array.from(map.values());
  }, [report, courseId]);

  // =====================================
  // FILTER ENROLLMENTS
  // =====================================

  const filteredEnrollments = useMemo(() => {
    if (!report) return [];

    return report.enrollments.filter(
      (enrollment) => {
        if (
          courseId &&
          enrollment.course.id !== courseId
        ) {
          return false;
        }

        if (
          batchId &&
          enrollment.batch.id !== batchId
        ) {
          return false;
        }

        return true;
      }
    );
  }, [report, courseId, batchId]);

  // =====================================
  // SUMMARY
  // =====================================

  const summary = useMemo(
    () => calculateTotals(filteredEnrollments),
    [filteredEnrollments]
  );

  const configuredAccounts = useMemo(
    () =>
      filteredEnrollments.filter(
        (item) => item.feeAccount !== null
      ).length,
    [filteredEnrollments]
  );

  // =====================================
  // LOADING / ERROR
  // =====================================

  if (loading && !report) {
    return (
      <div className={styles.loading}>
        Loading student finance details...
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className={styles.error}>
        <p>{error}</p>
        <button
          type="button"
          onClick={() =>
            setReload((value) => value + 1)
          }
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!report) return null;

  // =====================================
  // FINANCE PROFILE UI
  // =====================================

  return (
    <div className={styles.root}>
      {/* HEADER */}

      <div className={styles.header}>
        <div>
          <h3>Student Finance Overview</h3>

          <p>
            Course fees, payments, outstanding
            dues and transaction history.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          disabled={loading}
          onClick={() =>
            setReload((value) => value + 1)
          }
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}

      {/* FILTERS */}

      <div className={styles.filters}>
        <label className={styles.field}>
          Course

          <select
            value={courseId}
            onChange={(event) => {
              setCourseId(event.target.value);
              setBatchId("");
              setExpandedId(null);
            }}
          >
            <option value="">All Courses</option>

            {courseOptions.map((course) => (
              <option
                key={course.id}
                value={course.id}
              >
                {course.name}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          Batch

          <select
            value={batchId}
            onChange={(event) => {
              setBatchId(event.target.value);
              setExpandedId(null);
            }}
          >
            <option value="">All Batches</option>

            {batchOptions.map((batch) => (
              <option
                key={batch.id}
                value={batch.id}
              >
                {batch.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* SUMMARY */}

      <div className={styles.summaryGrid}>
        {(
          [
            ["Total Course Fee", summary.courseFee],
            ["Total Discount", summary.discountAmount],
            ["Net Payable", summary.netPayable],
            ["Total Payment Received", summary.totalPaid],
            ["Total Refunded", summary.totalRefunded],
            ["Net Paid", summary.netPaid],
            ["Outstanding Due", summary.outstandingDue],
            ["Credit Balance", summary.creditBalance],
          ] as const
        ).map(([label, value]) => (
          <div
            key={label}
            className={`${styles.summaryCard} ${
              label === "Outstanding Due"
                ? styles.dueCard
                : label === "Net Paid"
                  ? styles.paidCard
                  : ""
            }`}
          >
            <span>{label}</span>

            <strong>
              {configuredAccounts > 0
                ? formatMoney(value)
                : "—"}
            </strong>
          </div>
        ))}
      </div>

      <p className={styles.infoNote}>
        Financial totals are based on{" "}
        <strong>{configuredAccounts}</strong>{" "}
        configured Fee Account(s) out of{" "}
        <strong>{filteredEnrollments.length}</strong>{" "}
        Enrollment(s). Unconfigured fees are not
        included in these totals.
      </p>

      {/* ENROLLMENT FINANCE HISTORY */}

      <div className={styles.sectionHeader}>
        <div>
          <h3>Course-wise Payment Details</h3>

          <p>
            Separate financial records for
            each course enrollment.
          </p>
        </div>

        <span className={styles.count}>
          {filteredEnrollments.length} Enrollment(s)
        </span>
      </div>

      {filteredEnrollments.length === 0 && (
        <div className={styles.empty}>
          No enrollment finance records found.
        </div>
      )}

      {filteredEnrollments.map((enrollment) => {
        const account = enrollment.feeAccount;
        const detailsOpen =
          expandedId === enrollment.enrollmentId;

        return (
          <section
            key={enrollment.enrollmentId}
            className={styles.enrollmentCard}
          >
            {/* ENROLLMENT HEADER */}

            <div className={styles.enrollmentHeader}>
              <div>
                <h4>{enrollment.course.name}</h4>

                <p>
                  {enrollment.course.code}
                  {" · "}
                  {enrollment.batch.batchCode}
                  {" · "}
                  {friendly(enrollment.enrollmentStatus)}
                </p>
              </div>

              {account ? (
                <span
                  className={`${styles.badge} ${getStatusClass(
                    account.summary.paymentStatus
                  )}`}
                >
                  {friendly(
                    account.summary.paymentStatus
                  )}
                </span>
              ) : (
                <span
                  className={`${styles.badge} ${styles.notSet}`}
                >
                  Fee Not Set
                </span>
              )}
            </div>

            {!account ? (
              <div className={styles.emptyAccount}>
                <strong>
                  Fee Account Not Configured
                </strong>

                <p>
                  Create a Fee Account from Finance
                  Management to track payments and dues
                  for this enrollment.
                </p>
              </div>
            ) : (
              <>
                {/* ENROLLMENT SUMMARY */}

                <div className={styles.accountGrid}>
                  <div>
                    <span>Net Payable</span>
                    <strong>
                      {formatMoney(
                        account.summary.netPayable
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Total Paid</span>
                    <strong className={styles.greenText}>
                      {formatMoney(
                        account.summary.netPaid
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Outstanding Due</span>
                    <strong className={styles.orangeText}>
                      {formatMoney(
                        account.summary.outstandingDue
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Due Date</span>
                    <strong className={styles.dateText}>
                      {formatDate(account.dueDate)}
                    </strong>
                  </div>
                </div>

                <div className={styles.accountActions}>
                  <span>
                    {account.transactions.length}{" "}
                    Transaction(s)
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(
                        detailsOpen
                          ? null
                          : enrollment.enrollmentId
                      )
                    }
                  >
                    {detailsOpen
                      ? "Hide Payment History"
                      : "View Payment History"}
                  </button>
                </div>

                {/* PAYMENT HISTORY */}

                {detailsOpen && (
                  <div className={styles.details}>
                    <div className={styles.detailsTitle}>
                      <h4>Payment & Refund History</h4>

                      <p>
                        Posted and voided transactions.
                      </p>
                    </div>

                    {account.transactions.length === 0 ? (
                      <div className={styles.empty}>
                        No payment transactions recorded.
                      </div>
                    ) : (
                      <div className={styles.tableWrap}>
                        <table className={styles.table}>
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Type</th>
                              <th>Amount</th>
                              <th>Method</th>
                              <th>Reference</th>
                              <th>Status</th>
                              <th>Remarks</th>
                            </tr>
                          </thead>

                          <tbody>
                            {account.transactions.map(
                              (transaction) => (
                                <tr key={transaction.id}>
                                  <td>
                                    {formatDate(
                                      transaction.transactionDate
                                    )}
                                  </td>

                                  <td>
                                    {friendly(
                                      transaction.type
                                    )}
                                  </td>

                                  <td>
                                    {formatMoney(
                                      transaction.amount
                                    )}
                                  </td>

                                  <td>
                                    {friendly(
                                      transaction.method
                                    )}
                                  </td>

                                  <td>
                                    {transaction.referenceNumber ||
                                      "—"}
                                  </td>

                                  <td>
                                    <span
                                      className={`${styles.badge} ${
                                        transaction.status ===
                                        "POSTED"
                                          ? styles.paid
                                          : styles.notSet
                                      }`}
                                    >
                                      {friendly(
                                        transaction.status
                                      )}
                                    </span>
                                  </td>

                                  <td>
                                    {transaction.voidReason ||
                                      transaction.remarks ||
                                      "—"}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </section>
        );
      })}

      <p className={styles.footerNote}>
        Finance information is read-only in Student
        Profile. Record payments, refunds and fee
        adjustments from Finance Management.
      </p>
    </div>
  );
}
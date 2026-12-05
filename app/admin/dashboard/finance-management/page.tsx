
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import { useRouter } from "next/navigation";

import {
  authenticatedFetch,
  readApiError as errorMessage,
} from "../../lib/admin-auth";

import styles from "./finance-management.module.css";

type PaymentStatus =
  | "UNPAID"
  | "PARTIAL"
  | "PAID"
  | "CREDIT";

type TransactionType = "PAYMENT" | "REFUND";

type PaymentMethod =
  | "CASH"
  | "BKASH"
  | "NAGAD"
  | "BANK_TRANSFER"
  | "CARD"
  | "OTHER";

type Course = {
  id: string;
  code: string;
  name: string;
};

type Batch = {
  id: string;
  batchCode: string;
  title: string | null;
  course: Course;
};

type Enrollment = {
  id: string;
  status: string;
  feeAtEnrollment?: string | number | null;
  student: {
    id: string;
    studentId: string;
    fullName: string;
  };
  course: Course;
  batch: Batch;
};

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

type FeeTransaction = {
  id: string;
  type: TransactionType;
  amount: string;
  method: PaymentMethod;
  transactionDate: string;
  referenceNumber: string | null;
  remarks: string | null;
  status: "POSTED" | "VOIDED";
  voidReason: string | null;
  createdAt: string;
};

type FeeAccount = {
  id: string;
  enrollment: Enrollment;
  courseFee: string;
  discountAmount: string;
  dueDate: string | null;
  remarks: string | null;
  summary: FeeSummary;
  transactions: FeeTransaction[];
  createdAt: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type Paginated<T> = {
  data: T[];
  pagination: Pagination;
};

type BatchReport = {
  batch: {
    id: string;
    batchCode: string;
    title: string | null;
    course: Course;
  };
  totalStudents: number;
  configuredAccounts: number;
  summary: Omit<FeeSummary, "paymentStatus">;
  students: Array<{
    enrollmentId: string;
    enrollmentStatus: string;
    feeAccountId: string | null;
    student: {
      id: string;
      studentId: string;
      fullName: string;
    };
    summary: FeeSummary | null;
  }>;
};

type TransactionForm = {
  type: TransactionType;
  amount: string;
  method: PaymentMethod;
  transactionDate: string;
  referenceNumber: string;
  remarks: string;
};

type AccountForm = {
  enrollmentId: string;
  courseFee: string;
  discountAmount: string;
  dueDate: string;
  remarks: string;
};

const EMPTY_ACCOUNT_FORM: AccountForm = {
  enrollmentId: "",
  courseFee: "",
  discountAmount: "0.00",
  dueDate: "",
  remarks: "",
};

const PAYMENT_METHODS: PaymentMethod[] = [
  "CASH",
  "BKASH",
  "NAGAD",
  "BANK_TRANSFER",
  "CARD",
  "OTHER",
];

const MONEY_PATTERN =
  /^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/;

// =====================================
// FORMATTING
// =====================================

function friendly(value: string) {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
}

function money(value: string | number | null | undefined) {
  if (value === null || value === undefined) {
    return "—";
  }

  const raw = String(value);

  if (!/^-?\d+(?:\.\d{1,2})?$/.test(raw)) {
    return raw;
  }

  const negative = raw.startsWith("-");
  const positive = negative ? raw.slice(1) : raw;
  const [whole, decimals = ""] = positive.split(".");

  const grouped = whole.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  );

  return `${negative ? "-" : ""}৳${grouped}.${decimals.padEnd(2, "0")}`;
}

function cents(value: string): bigint {
  if (!MONEY_PATTERN.test(value)) {
    throw new Error(
      "Enter a valid amount with up to two decimal places."
    );
  }

  const [whole, fraction = ""] = value.split(".");

  return (
    BigInt(whole) * BigInt(100) +
    BigInt(fraction.padEnd(2, "0") || "0")
  );
}


function todayBD() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Dhaka",
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value || "";

  return `${get("year")}-${get("month")}-${get("day")}`;
}


function displayDate(value: string | null | undefined) {
  if (!value) return "—";

  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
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

function statusStyle(status: PaymentStatus) {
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
// API HELPERS
// =====================================

async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await authenticatedFetch(
    path,
    options
  );

  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }

  return (await response.json()) as T;
}

// =====================================
// MAIN COMPONENT
// =====================================

export default function FinanceManagementPage() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [accessError, setAccessError] = useState("");

  const [tab, setTab] =
    useState<"accounts" | "reports">("accounts");

  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);

  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");

  const [accounts, setAccounts] =
    useState<FeeAccount[]>([]);

  const [pagination, setPagination] =
    useState<Pagination>({
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    });

  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // NEW ACCOUNT

  const [createOpen, setCreateOpen] = useState(false);
  const [accountForm, setAccountForm] =
    useState<AccountForm>({
      ...EMPTY_ACCOUNT_FORM,
    });

  const [enrollmentSearch, setEnrollmentSearch] =
    useState("");

  const [enrollments, setEnrollments] =
    useState<Enrollment[]>([]);

  const [enrollmentLoading, setEnrollmentLoading] =
    useState(false);

  // ACCOUNT DETAILS

  const [selectedAccount, setSelectedAccount] =
    useState<FeeAccount | null>(null);

  const [detailsLoading, setDetailsLoading] =
    useState(false);

  const [editFee, setEditFee] = useState(false);

  const [transactionForm, setTransactionForm] =
    useState<TransactionForm>({
      type: "PAYMENT",
      amount: "",
      method: "CASH",
      transactionDate: todayBD(),
      referenceNumber: "",
      remarks: "",
    });

  // REPORTS

  const [batchReport, setBatchReport] =
    useState<BatchReport | null>(null);

  const [reportLoading, setReportLoading] =
    useState(false);

  const [modalError, setModalError] = useState("");

  // =====================================
  // AUTHENTICATION
  // =====================================

  useEffect(() => {
    let active = true;

    async function verify() {
      try {
        const session = await api<{
          user?: { role?: string | null };
          role?: string | null;
        }>("/auth/session");

        const role =
          session.user?.role ?? session.role;

        if (
          role !== "SUPER_ADMIN" &&
          role !== "ADMIN"
        ) {
          throw new Error(
            "You do not have access to Finance Management."
          );
        }

        if (active) setAuthorized(true);
      } catch (caught) {
        if (active) {
          setAccessError(
            caught instanceof Error
              ? caught.message
              : "Access verification failed."
          );
        }
      } finally {
        if (active) setChecking(false);
      }
    }

    void verify();

    return () => {
      active = false;
    };
  }, []);

  // =====================================
  // LOAD COURSE / BATCH OPTIONS
  // =====================================

  useEffect(() => {
    if (!authorized) return;

    let active = true;

    async function loadOptions() {
      try {
        const [courseResult, batchResult] =
          await Promise.all([
            api<Paginated<Course>>(
              "/course-management/courses?page=1&limit=100"
            ),
            api<Paginated<Batch>>(
              "/course-management/batches?page=1&limit=100"
            ),
          ]);

        if (!active) return;

        setCourses(courseResult.data);
        setBatches(batchResult.data);
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load courses and batches."
          );
        }
      }
    }

    void loadOptions();

    return () => {
      active = false;
    };
  }, [authorized]);

  const filteredBatches = useMemo(
    () =>
      courseId
        ? batches.filter(
            (batch) => batch.course.id === courseId
          )
        : batches,
    [batches, courseId]
  );

  // =====================================
  // LOAD FEE ACCOUNTS
  // =====================================

  const loadAccounts = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "20",
    });

    if (courseId) params.set("courseId", courseId);
    if (batchId) params.set("batchId", batchId);

    return api<Paginated<FeeAccount>>(
      `/finance/accounts?${params.toString()}`
    );
  }, [page, courseId, batchId]);

  useEffect(() => {
    if (!authorized) return;

    let active = true;

    async function load() {
      setLoading(true);

      try {
        const result = await loadAccounts();

        if (!active) return;

        setAccounts(result.data);
        setPagination(result.pagination);
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load fee accounts."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [authorized, loadAccounts, reload]);

  function refresh() {
    setReload((value) => value + 1);
  }

  function changeCourse(id: string) {
    setCourseId(id);
    setBatchId("");
    setPage(1);
    setBatchReport(null);
  }

  function changeBatch(id: string) {
    setBatchId(id);
    setPage(1);
    setBatchReport(null);
  }

  // =====================================
  // VISIBLE PAGE TOTALS
  // =====================================

  const pageTotals = useMemo(() => {
    let payable = BigInt(0);
    let paid = BigInt(0);
    let due = BigInt(0);
    let credit = BigInt(0);

    const parse = (value: string) => {
      const [whole, fraction = ""] = value.split(".");
      return (
        BigInt(whole) * BigInt(100) +
        BigInt(fraction.padEnd(2, "0") || "0")
      );
    };

    for (const account of accounts) {
      payable += parse(account.summary.netPayable);
      paid += parse(account.summary.netPaid);
      due += parse(account.summary.outstandingDue);
      credit += parse(account.summary.creditBalance);
    }

    const format = (value: bigint) => {
      const whole = value / BigInt(100);
      const fraction = (value % BigInt(100))
        .toString()
        .padStart(2, "0");

      return money(`${whole}.${fraction}`);
    };

    return {
      payable: format(payable),
      paid: format(paid),
      due: format(due),
      credit: format(credit),
    };
  }, [accounts]);

  // =====================================
  // FIND STUDENT ENROLLMENTS
  // =====================================

  const findEnrollments = useCallback(
    async (search: string) => {
      setEnrollmentLoading(true);
      setModalError("");

      try {
        const params = new URLSearchParams({
          page: "1",
          limit: "100",
        });

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (courseId) {
          params.set("courseId", courseId);
        }

        if (batchId) {
          params.set("batchId", batchId);
        }

        const result = await api<
          Paginated<Enrollment>
        >(
          `/course-management/enrollments?${params.toString()}`
        );

        setEnrollments(result.data);
      } catch (caught) {
        setModalError(
          caught instanceof Error
            ? caught.message
            : "Unable to find enrollments."
        );
      } finally {
        setEnrollmentLoading(false);
      }
    },
    [courseId, batchId]
  );

  function openCreate() {
    setModalError("");
    setEnrollmentSearch("");
    setEnrollments([]);
    setAccountForm({
      ...EMPTY_ACCOUNT_FORM,
    });
    setCreateOpen(true);
  }

  useEffect(() => {
    if (!createOpen) return;
    void findEnrollments("");
  }, [createOpen, findEnrollments]);

  function selectEnrollment(id: string) {
    const enrollment = enrollments.find(
      (item) => item.id === id
    );

    const suggestedFee =
      enrollment?.feeAtEnrollment;

    setAccountForm((current) => ({
      ...current,
      enrollmentId: id,
      courseFee:
        suggestedFee !== null &&
        suggestedFee !== undefined &&
        String(suggestedFee) !== ""
          ? String(suggestedFee)
          : "",
    }));
  }

  // =====================================
  // CREATE FEE ACCOUNT
  // =====================================

  async function createAccount(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    if (saving) return;

    setModalError("");

    try {
      if (!accountForm.enrollmentId) {
        throw new Error(
          "Select a student enrollment."
        );
      }

      const fee = cents(accountForm.courseFee);
      const discount = cents(
        accountForm.discountAmount || "0"
      );

      if (discount > fee) {
        throw new Error(
          "Discount cannot exceed course fee."
        );
      }

      setSaving(true);

      const result = await api<FeeAccount>(
        "/finance/accounts",
        {
          method: "POST",
          body: JSON.stringify({
            enrollmentId:
              accountForm.enrollmentId,
            courseFee: accountForm.courseFee,
            discountAmount:
              accountForm.discountAmount || "0",
            ...(accountForm.dueDate
              ? { dueDate: accountForm.dueDate }
              : {}),
            ...(accountForm.remarks.trim()
              ? { remarks: accountForm.remarks.trim() }
              : {}),
          }),
        }
      );

      setCreateOpen(false);
      setSuccess(
        "Student fee account created successfully."
      );
      setError("");
      setPage(1);
      setSelectedAccount(result);
      setEditFee(false);
      refresh();
    } catch (caught) {
      setModalError(
        caught instanceof Error
          ? caught.message
          : "Unable to create fee account."
      );
    } finally {
      setSaving(false);
    }
  }

  // =====================================
  // ACCOUNT DETAILS / PAYMENT HISTORY
  // =====================================

  async function openDetails(id: string) {
    setDetailsLoading(true);
    setSelectedAccount(null);
    setModalError("");
    setEditFee(false);

    try {
      const result = await api<FeeAccount>(
        `/finance/accounts/${id}`
      );

      setSelectedAccount(result);
      setAccountForm({
        enrollmentId: result.enrollment.id,
        courseFee: result.courseFee,
        discountAmount: result.discountAmount,
        dueDate: result.dueDate || "",
        remarks: result.remarks || "",
      });
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to load account details."
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  async function saveFeeSettings(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selectedAccount || saving) return;
    setModalError("");

    try {
      if (
        cents(accountForm.discountAmount || "0") >
        cents(accountForm.courseFee)
      ) {
        throw new Error(
          "Discount cannot exceed course fee."
        );
      }

      setSaving(true);

      const updated = await api<FeeAccount>(
        `/finance/accounts/${selectedAccount.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            courseFee: accountForm.courseFee,
            discountAmount:
              accountForm.discountAmount || "0",
            dueDate: accountForm.dueDate || null,
            remarks: accountForm.remarks.trim() || null,
          }),
        }
      );

      setSelectedAccount(updated);
      setEditFee(false);
      setSuccess("Fee settings updated successfully.");
      setBatchReport(null);
      refresh();
    } catch (caught) {
      setModalError(
        caught instanceof Error
          ? caught.message
          : "Unable to update fee settings."
      );
    } finally {
      setSaving(false);
    }
  }

  // =====================================
  // RECORD PAYMENT / REFUND
  // =====================================

  async function submitTransaction(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selectedAccount || saving) return;

    setModalError("");

    try {
      if (cents(transactionForm.amount) <= BigInt(0)) {
        throw new Error(
          "Amount must be greater than zero."
        );
      }

      if (
        transactionForm.type === "REFUND" &&
        cents(transactionForm.amount) >
          cents(selectedAccount.summary.netPaid)
      ) {
        throw new Error(
          "Refund exceeds the available Net Paid amount."
        );
      }

      setSaving(true);

      const endpoint =
        transactionForm.type === "PAYMENT"
          ? "payments"
          : "refunds";

      const updated = await api<FeeAccount>(
        `/finance/accounts/${selectedAccount.id}/${endpoint}`,
        {
          method: "POST",
          body: JSON.stringify({
            amount: transactionForm.amount,
            method: transactionForm.method,
            transactionDate:
              transactionForm.transactionDate,
            ...(transactionForm.referenceNumber.trim()
              ? {
                  referenceNumber:
                    transactionForm.referenceNumber.trim(),
                }
              : {}),
            ...(transactionForm.remarks.trim()
              ? {
                  remarks:
                    transactionForm.remarks.trim(),
                }
              : {}),
          }),
        }
      );

      setSelectedAccount(updated);
      setTransactionForm({
        type: "PAYMENT",
        amount: "",
        method: "CASH",
        transactionDate: todayBD(),
        referenceNumber: "",
        remarks: "",
      });

      setSuccess(
        endpoint === "payments"
          ? "Payment recorded successfully."
          : "Refund recorded successfully."
      );

      setBatchReport(null);
      refresh();
    } catch (caught) {
      setModalError(
        caught instanceof Error
          ? caught.message
          : "Unable to record transaction."
      );
    } finally {
      setSaving(false);
    }
  }

  // =====================================
  // VOID TRANSACTION
  // =====================================

  async function voidTransaction(
    transaction: FeeTransaction
  ) {
    if (!selectedAccount || saving) return;

    const reason = window.prompt(
      `Void ${friendly(transaction.type)} ${money(transaction.amount)}?\n\nEnter a reason (minimum 5 characters):`
    );

    if (reason === null) return;

    if (reason.trim().length < 5) {
      setModalError(
        "Void reason must contain at least 5 characters."
      );
      return;
    }

    setSaving(true);
    setModalError("");

    try {
      const updated = await api<FeeAccount>(
        `/finance/transactions/${transaction.id}/void`,
        {
          method: "PATCH",
          body: JSON.stringify({
            reason: reason.trim(),
          }),
        }
      );

      setSelectedAccount(updated);
      setSuccess(
        "Transaction voided. Account balance recalculated."
      );
      setBatchReport(null);
      refresh();
    } catch (caught) {
      setModalError(
        caught instanceof Error
          ? caught.message
          : "Unable to void transaction."
      );
    } finally {
      setSaving(false);
    }
  }

  // =====================================
  // BATCH FINANCE REPORT
  // =====================================

  async function generateBatchReport() {
    if (!batchId) {
      setError("Select a batch first.");
      return;
    }

    setReportLoading(true);
    setError("");

    try {
      const result = await api<BatchReport>(
        `/finance/batches/${batchId}/report`
      );

      setBatchReport(result);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to generate batch report."
      );
    } finally {
      setReportLoading(false);
    }
  }

  // =====================================
  // AUTH STATES
  // =====================================

  if (checking) {
    return (
      <main className={styles.center}>
        Checking Finance Management access...
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className={styles.center}>
        <div className={styles.panel}>
          <h2>Access Restricted</h2>
          <p>{accessError}</p>
          <button
            className={styles.primaryButton}
            onClick={() =>
              router.push("/admin/dashboard")
            }
          >
            Back to Dashboard
          </button>
        </div>
      </main>
    );
  }

  // =====================================
  // PAGE UI
  // =====================================

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>
              SKYHUB ACADEMY MANAGEMENT SYSTEM
            </p>
            <h1>Finance Management</h1>
            <p className={styles.subtitle}>
              Student fee accounts, payments,
              outstanding dues and financial reports.
            </p>
          </div>

          <div className={styles.headerActions}>
            <button
              className={styles.secondaryButton}
              onClick={() => refresh()}
            >
              Refresh
            </button>
            <button
              className={styles.secondaryButton}
              onClick={() =>
                router.push("/admin/dashboard")
              }
            >
              ← Dashboard
            </button>
          </div>
        </header>

        {/* FILTERS */}

        <section className={styles.filters}>
          <label className={styles.field}>
            Course
            <select
              value={courseId}
              onChange={(event) =>
                changeCourse(event.target.value)
              }
            >
              <option value="">All Courses</option>
              {courses.map((course) => (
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
              onChange={(event) =>
                changeBatch(event.target.value)
              }
            >
              <option value="">All Batches</option>
              {filteredBatches.map((batch) => (
                <option
                  key={batch.id}
                  value={batch.id}
                >
                  {batch.batchCode} — {batch.course.name}
                </option>
              ))}
            </select>
          </label>
        </section>

        <section className={styles.panel}>
          <div className={styles.tabs}>
            <button
              className={
                tab === "accounts"
                  ? styles.activeTab
                  : ""
              }
              onClick={() => setTab("accounts")}
            >
              Student Fee Accounts
            </button>

            <button
              className={
                tab === "reports"
                  ? styles.activeTab
                  : ""
              }
              onClick={() => setTab("reports")}
            >
              Finance Reports
            </button>
          </div>

          {error && (
            <div className={styles.error} role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className={styles.success} role="status">
              {success}
            </div>
          )}

          {/* FEE ACCOUNTS */}

          {tab === "accounts" && (
            <>
              <div className={styles.sectionHeader}>
                <div>
                  <h2>Student Fee Accounts</h2>
                  <p className={styles.subtitle}>
                    Track payments and dues by enrollment.
                  </p>
                </div>

                <button
                  className={styles.primaryButton}
                  onClick={openCreate}
                >
                  + Create Fee Account
                </button>
              </div>

              <div className={styles.stats}>
                <div className={styles.statCard}>
                  <span>Net Payable</span>
                  <strong>{pageTotals.payable}</strong>
                </div>

                <div className={styles.statCard}>
                  <span>Net Paid</span>
                  <strong>{pageTotals.paid}</strong>
                </div>

                <div
                  className={`${styles.statCard} ${styles.dueCard}`}
                >
                  <span>Outstanding Due</span>
                  <strong>{pageTotals.due}</strong>
                </div>

                <div className={styles.statCard}>
                  <span>Credit Balance</span>
                  <strong>{pageTotals.credit}</strong>
                </div>
              </div>

              <p className={styles.note}>
                These totals cover the accounts visible
                on this page only. Use Finance Reports for
                a complete batch summary.
              </p>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Course / Batch</th>
                      <th>Net Payable</th>
                      <th>Paid</th>
                      <th>Due</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {accounts.length === 0 ? (
                      <tr>
                        <td
                          className={styles.emptyCell}
                          colSpan={7}
                        >
                          {loading
                            ? "Loading fee accounts..."
                            : "No fee accounts found."}
                        </td>
                      </tr>
                    ) : (
                      accounts.map((account) => (
                        <tr key={account.id}>
                          <td>
                            <strong>
                              {account.enrollment.student.fullName}
                            </strong>
                            <small className={styles.subline}>
                              {
                                account.enrollment.student
                                  .studentId
                              }
                            </small>
                          </td>

                          <td>
                            <strong>
                              {account.enrollment.batch.batchCode}
                            </strong>
                            <small className={styles.subline}>
                              {account.enrollment.course.name}
                            </small>
                          </td>

                          <td>
                            {money(account.summary.netPayable)}
                          </td>

                          <td className={styles.paidAmount}>
                            {money(account.summary.netPaid)}
                          </td>

                          <td className={styles.dueAmount}>
                            {money(
                              account.summary.outstandingDue
                            )}
                          </td>

                          <td>
                            <span
                              className={`${styles.badge} ${statusStyle(
                                account.summary.paymentStatus
                              )}`}
                            >
                              {friendly(
                                account.summary.paymentStatus
                              )}
                            </span>
                          </td>

                          <td>
                            <button
                              className={styles.smallButton}
                              disabled={detailsLoading}
                              onClick={() =>
                                void openDetails(account.id)
                              }
                            >
                              View / Payment
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className={styles.pagination}>
                <span>
                  {pagination.total} Fee Account(s) ·
                  Page {page} of{" "}
                  {Math.max(1, pagination.totalPages)}
                </span>

                <div className={styles.buttonRow}>
                  <button
                    disabled={loading || page <= 1}
                    onClick={() =>
                      setPage((current) => current - 1)
                    }
                  >
                    Previous
                  </button>

                  <button
                    disabled={
                      loading ||
                      page >= pagination.totalPages
                    }
                    onClick={() =>
                      setPage((current) => current + 1)
                    }
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}

          {/* FINANCE REPORTS */}

          {tab === "reports" && (
            <>
              <div className={styles.sectionHeader}>
                <div>
                  <h2>Batch Finance Report</h2>
                  <p className={styles.subtitle}>
                    Total payable, collection and
                    outstanding balance by batch.
                  </p>
                </div>

                <button
                  className={styles.primaryButton}
                  disabled={!batchId || reportLoading}
                  onClick={() =>
                    void generateBatchReport()
                  }
                >
                  {reportLoading
                    ? "Generating..."
                    : "Generate Batch Report"}
                </button>
              </div>

              {!batchId && (
                <p className={styles.note}>
                  Select a batch above to generate
                  its financial report.
                </p>
              )}

              {batchReport && (
                <>
                  <h3 className={styles.reportTitle}>
                    {batchReport.batch.course.name} —{" "}
                    {batchReport.batch.batchCode}
                  </h3>

                  <div className={styles.stats}>
                    <div className={styles.statCard}>
                      <span>Total Payable</span>
                      <strong>
                        {money(
                          batchReport.summary.netPayable
                        )}
                      </strong>
                    </div>

                    <div className={styles.statCard}>
                      <span>Total Net Paid</span>
                      <strong>
                        {money(batchReport.summary.netPaid)}
                      </strong>
                    </div>

                    <div
                      className={`${styles.statCard} ${styles.dueCard}`}
                    >
                      <span>Total Due</span>
                      <strong>
                        {money(
                          batchReport.summary.outstandingDue
                        )}
                      </strong>
                    </div>

                    <div className={styles.statCard}>
                      <span>Fee Accounts</span>
                      <strong>
                        {batchReport.configuredAccounts}
                        {" / "}
                        {batchReport.totalStudents}
                      </strong>
                    </div>
                  </div>

                  <p className={styles.note}>
                    Students without a configured Fee Account
                    are listed below as Not Set and are not
                    counted in the financial totals.
                  </p>

                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Net Payable</th>
                          <th>Paid</th>
                          <th>Due</th>
                          <th>Status</th>
                          <th>Details</th>
                        </tr>
                      </thead>

                      <tbody>
                        {batchReport.students.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className={styles.emptyCell}
                            >
                              No enrolled students.
                            </td>
                          </tr>
                        ) : (
                          batchReport.students.map((row) => (
                            <tr key={row.enrollmentId}>
                              <td>
                                <strong>
                                  {row.student.fullName}
                                </strong>
                                <small className={styles.subline}>
                                  {row.student.studentId}
                                </small>
                              </td>

                              <td>
                                {row.summary
                                  ? money(
                                      row.summary.netPayable
                                    )
                                  : "Not Set"}
                              </td>

                              <td>
                                {row.summary
                                  ? money(row.summary.netPaid)
                                  : "—"}
                              </td>

                              <td className={styles.dueAmount}>
                                {row.summary
                                  ? money(
                                      row.summary.outstandingDue
                                    )
                                  : "—"}
                              </td>

                              <td>
                                {row.summary ? (
                                  <span
                                    className={`${styles.badge} ${statusStyle(
                                      row.summary.paymentStatus
                                    )}`}
                                  >
                                    {friendly(
                                      row.summary.paymentStatus
                                    )}
                                  </span>
                                ) : (
                                  "Not Set"
                                )}
                              </td>

                              <td>
                                {row.feeAccountId ? (
                                  <button
                                    className={styles.smallButton}
                                    onClick={() =>
                                      void openDetails(
                                        row.feeAccountId!
                                      )
                                    }
                                  >
                                    View
                                  </button>
                                ) : (
                                  "—"
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </div>

      {/* =====================================
          CREATE FEE ACCOUNT MODAL
      ===================================== */}

      {createOpen && (
        <div className={styles.backdrop}>
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label="Create student fee account"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>
                  FINANCE MANAGEMENT
                </p>
                <h2>Create Student Fee Account</h2>
              </div>

              <button
                className={styles.closeButton}
                disabled={saving}
                onClick={() => setCreateOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form
              className={styles.modalBody}
              onSubmit={createAccount}
            >
              {modalError && (
                <p className={styles.error}>
                  {modalError}
                </p>
              )}

              <div className={styles.searchRow}>
                <label className={styles.field}>
                  Find Student Enrollment
                  <input
                    type="search"
                    value={enrollmentSearch}
                    placeholder="Name or Student ID"
                    onChange={(event) =>
                      setEnrollmentSearch(
                        event.target.value
                      )
                    }
                  />
                </label>

                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={enrollmentLoading}
                  onClick={() =>
                    void findEnrollments(
                      enrollmentSearch
                    )
                  }
                >
                  {enrollmentLoading
                    ? "Searching..."
                    : "Find"}
                </button>
              </div>

              <div className={styles.formGrid}>
                <label
                  className={`${styles.field} ${styles.full}`}
                >
                  Student / Course Enrollment *

                  <select
                    required
                    value={accountForm.enrollmentId}
                    onChange={(event) =>
                      selectEnrollment(
                        event.target.value
                      )
                    }
                  >
                    <option value="">
                      Select Enrollment
                    </option>

                    {enrollments.map((enrollment) => (
                      <option
                        key={enrollment.id}
                        value={enrollment.id}
                        disabled={[
                          "CANCELLED",
                          "WITHDRAWN",
                          "TRANSFERRED",
                        ].includes(enrollment.status)}
                      >
                        {enrollment.student.fullName}
                        {" — "}
                        {enrollment.student.studentId}
                        {" — "}
                        {enrollment.batch.batchCode}
                        {" ("}
                        {enrollment.status}
                        {")"}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  Total Course Fee *

                  <input
                    required
                    inputMode="decimal"
                    placeholder="20000.00"
                    value={accountForm.courseFee}
                    onChange={(event) =>
                      setAccountForm((current) => ({
                        ...current,
                        courseFee: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Discount Amount

                  <input
                    inputMode="decimal"
                    placeholder="0.00"
                    value={accountForm.discountAmount}
                    onChange={(event) =>
                      setAccountForm((current) => ({
                        ...current,
                        discountAmount:
                          event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Due Date

                  <input
                    type="date"
                    value={accountForm.dueDate}
                    onChange={(event) =>
                      setAccountForm((current) => ({
                        ...current,
                        dueDate: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Remarks

                  <input
                    placeholder="Optional notes"
                    value={accountForm.remarks}
                    onChange={(event) =>
                      setAccountForm((current) => ({
                        ...current,
                        remarks: event.target.value,
                      }))
                    }
                  />
                </label>
              </div>

              <p className={styles.note}>
                Select an existing Course Enrollment.
                A Student may have separate Fee Accounts
                for different Enrollments.
              </p>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={saving}
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </button>

                <button
                  className={styles.primaryButton}
                  type="submit"
                  disabled={saving}
                >
                  {saving
                    ? "Creating..."
                    : "Create Fee Account"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* =====================================
          FEE ACCOUNT DETAILS MODAL
      ===================================== */}

      {selectedAccount && (
        <div className={styles.backdrop}>
          <section
            className={`${styles.modal} ${styles.modalWide}`}
            role="dialog"
            aria-modal="true"
            aria-label="Student fee account details"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>
                  STUDENT PAYMENT & DUE DETAILS
                </p>

                <h2>
                  {
                    selectedAccount.enrollment.student
                      .fullName
                  }
                </h2>

                <p className={styles.subtitle}>
                  {
                    selectedAccount.enrollment.student
                      .studentId
                  }
                  {" · "}
                  {
                    selectedAccount.enrollment.course
                      .name
                  }
                  {" · "}
                  {
                    selectedAccount.enrollment.batch
                      .batchCode
                  }
                </p>
              </div>

              <button
                className={styles.closeButton}
                disabled={saving}
                onClick={() =>
                  setSelectedAccount(null)
                }
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className={styles.modalBody}>
              {modalError && (
                <p className={styles.error}>
                  {modalError}
                </p>
              )}

              {/* ACCOUNT SUMMARY */}

              <div className={styles.detailsGrid}>
                {[
                  [
                    "Total Course Fee",
                    selectedAccount.summary.courseFee,
                  ],
                  [
                    "Discount",
                    selectedAccount.summary.discountAmount,
                  ],
                  [
                    "Net Payable",
                    selectedAccount.summary.netPayable,
                  ],
                  [
                    "Total Payment Received",
                    selectedAccount.summary.totalPaid,
                  ],
                  [
                    "Total Refunded",
                    selectedAccount.summary.totalRefunded,
                  ],
                  [
                    "Net Paid",
                    selectedAccount.summary.netPaid,
                  ],
                  [
                    "Outstanding Due",
                    selectedAccount.summary.outstandingDue,
                  ],
                  [
                    "Credit Balance",
                    selectedAccount.summary.creditBalance,
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className={styles.detailCard}
                  >
                    <span>{label}</span>
                    <strong>{money(value)}</strong>
                  </div>
                ))}
              </div>

              <div className={styles.statusRow}>
                <span
                  className={`${styles.badge} ${statusStyle(
                    selectedAccount.summary.paymentStatus
                  )}`}
                >
                  {friendly(
                    selectedAccount.summary.paymentStatus
                  )}
                </span>

                <span>
                  Due Date:{" "}
                  {displayDate(selectedAccount.dueDate)}
                </span>
              </div>

              {/* FEE SETTINGS */}

              <div className={styles.sectionHeader}>
                <h3>Fee Settings</h3>

                <button
                  className={styles.secondaryButton}
                  onClick={() => {
                    setEditFee(!editFee);
                    setModalError("");
                  }}
                >
                  {editFee ? "Cancel Edit" : "Edit Fee"}
                </button>
              </div>

              {editFee && (
                <form
                  className={styles.formGrid}
                  onSubmit={saveFeeSettings}
                >
                  <label className={styles.field}>
                    Course Fee
                    <input
                      required
                      inputMode="decimal"
                      value={accountForm.courseFee}
                      onChange={(event) =>
                        setAccountForm((current) => ({
                          ...current,
                          courseFee: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <label className={styles.field}>
                    Discount
                    <input
                      inputMode="decimal"
                      value={accountForm.discountAmount}
                      onChange={(event) =>
                        setAccountForm((current) => ({
                          ...current,
                          discountAmount:
                            event.target.value,
                        }))
                      }
                    />
                  </label>

                  <label className={styles.field}>
                    Due Date
                    <input
                      type="date"
                      value={accountForm.dueDate}
                      onChange={(event) =>
                        setAccountForm((current) => ({
                          ...current,
                          dueDate: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <label className={styles.field}>
                    Remarks
                    <input
                      value={accountForm.remarks}
                      onChange={(event) =>
                        setAccountForm((current) => ({
                          ...current,
                          remarks: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <div className={styles.full}>
                    <button
                      className={styles.primaryButton}
                      disabled={saving}
                    >
                      Save Fee Settings
                    </button>
                  </div>
                </form>
              )}

              {/* NEW PAYMENT / REFUND */}

              <h3 className={styles.formTitle}>
                Record Payment / Refund
              </h3>

              <form
                className={styles.formGrid}
                onSubmit={submitTransaction}
              >
                <label className={styles.field}>
                  Transaction Type

                  <select
                    value={transactionForm.type}
                    onChange={(event) =>
                      setTransactionForm((current) => ({
                        ...current,
                        type: event.target
                          .value as TransactionType,
                      }))
                    }
                  >
                    <option value="PAYMENT">
                      Payment
                    </option>
                    <option value="REFUND">
                      Refund
                    </option>
                  </select>
                </label>

                <label className={styles.field}>
                  Amount *

                  <input
                    required
                    inputMode="decimal"
                    placeholder="5000.00"
                    value={transactionForm.amount}
                    onChange={(event) =>
                      setTransactionForm((current) => ({
                        ...current,
                        amount: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Payment Method

                  <select
                    value={transactionForm.method}
                    onChange={(event) =>
                      setTransactionForm((current) => ({
                        ...current,
                        method: event.target
                          .value as PaymentMethod,
                      }))
                    }
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option
                        key={method}
                        value={method}
                      >
                        {friendly(method)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  Transaction Date

                  <input
                    required
                    type="date"
                    value={transactionForm.transactionDate}
                    onChange={(event) =>
                      setTransactionForm((current) => ({
                        ...current,
                        transactionDate:
                          event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Reference Number

                  <input
                    maxLength={120}
                    placeholder="Optional Trx ID"
                    value={
                      transactionForm.referenceNumber
                    }
                    onChange={(event) =>
                      setTransactionForm((current) => ({
                        ...current,
                        referenceNumber:
                          event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Remarks

                  <input
                    placeholder="Optional payment note"
                    value={transactionForm.remarks}
                    onChange={(event) =>
                      setTransactionForm((current) => ({
                        ...current,
                        remarks: event.target.value,
                      }))
                    }
                  />
                </label>

                <div className={styles.full}>
                  <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : transactionForm.type === "PAYMENT"
                        ? "Save Payment"
                        : "Save Refund"}
                  </button>
                </div>
              </form>

              {/* PAYMENT HISTORY */}

              <div className={styles.sectionHeader}>
                <h3>Transaction History</h3>

                <span className={styles.muted}>
                  {selectedAccount.transactions.length}
                  {" "}Transaction(s)
                </span>
              </div>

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
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {selectedAccount.transactions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className={styles.emptyCell}
                        >
                          No payment transactions recorded.
                        </td>
                      </tr>
                    ) : (
                      selectedAccount.transactions.map(
                        (transaction) => (
                          <tr key={transaction.id}>
                            <td>
                              {displayDate(
                                transaction.transactionDate
                              )}
                            </td>

                            <td>
                              {friendly(transaction.type)}
                            </td>

                            <td>
                              {money(transaction.amount)}
                            </td>

                            <td>
                              {friendly(transaction.method)}
                            </td>

                            <td>
                              {transaction.referenceNumber ||
                                "—"}
                            </td>

                            <td>
                              <span
                                className={`${styles.badge} ${
                                  transaction.status === "POSTED"
                                    ? styles.paid
                                    : styles.unpaid
                                }`}
                              >
                                {friendly(transaction.status)}
                              </span>

                              {transaction.voidReason && (
                                <small
                                  className={styles.subline}
                                >
                                  {transaction.voidReason}
                                </small>
                              )}
                            </td>

                            <td>
                              {transaction.status === "POSTED" ? (
                                <button
                                  className={styles.voidButton}
                                  disabled={saving}
                                  onClick={() =>
                                    void voidTransaction(
                                      transaction
                                    )
                                  }
                                >
                                  Void
                                </button>
                              ) : (
                                "—"
                              )}
                            </td>
                          </tr>
                        )
                      )
                    )}
                  </tbody>
                </table>
              </div>

              <p className={styles.note}>
                Posted Payments increase Net Paid;
                Refunds decrease Net Paid. Voided
                Transactions remain in History but
                are excluded from financial calculations.
              </p>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

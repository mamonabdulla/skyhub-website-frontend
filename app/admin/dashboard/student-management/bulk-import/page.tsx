"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type ChangeEvent,
  type DragEvent,
} from "react";

import Link from "next/link";

import {
  authenticatedFetch,
  readApiError,
} from "../../../lib/admin-auth";

import type {
  ImportPreview,
  ImportResult,
  ImportRow,
  ImportRowStatus,
  ImportHistoryStatus,
  ImportHistoryResponse,
  ImportHistoryDetails,
  ImportIssue,
} from "./import-types";

import styles from "./bulk-import.module.css";

// =====================================
// CONFIGURATION
// =====================================

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const PREVIEW_PAGE_SIZE = 20;

const EMPTY_HISTORY: ImportHistoryResponse = {
  data: [],
  meta: {
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },
};

// =====================================
// HELPERS
// =====================================

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

function formatFileSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    : `${(bytes / 1024).toFixed(1)} KB`;
}

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

async function downloadFile(
  path: string,
  fileName: string
) {
  const response = await authenticatedFetch(path);

  if (!response.ok) {
    throw new Error(await readApiError(response));
  }

  const blob = await response.blob();

  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = fileName;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

// =====================================
// REUSABLE COMPONENTS
// =====================================

function StatusBadge({
  status,
}: {
  status: ImportRowStatus | ImportHistoryStatus;
}) {
  return (
    <span
      className={`${styles.badge} ${
        styles[status.toLowerCase()]
      }`}
    >
      {status}
    </span>
  );
}

function Metric({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: number;
  tone?: "neutral" | "green" | "amber" | "red";
}) {
  return (
    <div className={styles.metric}>
      <span>{label}</span>

      <strong className={styles[tone]}>
        {value.toLocaleString()}
      </strong>
    </div>
  );
}

function IssueList({
  issues,
  warning = false,
}: {
  issues: ImportIssue[];
  warning?: boolean;
}) {
  if (issues.length === 0) return null;

  return (
    <ul
      className={
        warning
          ? styles.warningList
          : styles.issueList
      }
    >
      {issues.map((issue, index) => (
        <li key={`${issue.code}-${index}`}>
          <strong>{issue.field}:</strong>{" "}
          {issue.message}
        </li>
      ))}
    </ul>
  );
}

// =====================================
// MAIN PAGE
// =====================================

export default function BulkStudentImportPage() {
  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const busyRef = useRef(false);

  const historyRequestRef =
    useRef<AbortController | null>(null);

  const detailsRequestRef =
    useRef<AbortController | null>(null);

  const [tab, setTab] =
    useState<"import" | "history">("import");

  const [file, setFile] =
    useState<File | null>(null);

  const [preview, setPreview] =
    useState<ImportPreview | null>(null);

  const [result, setResult] =
    useState<ImportResult | null>(null);

  const [busy, setBusy] =
    useState<"preview" | "confirm" | null>(null);

  const [dragging, setDragging] =
    useState(false);

  const [error, setError] =
    useState("");

  const [historyError, setHistoryError] =
    useState("");

  const [templateLoading, setTemplateLoading] =
    useState(false);

  const [confirmed, setConfirmed] =
    useState(false);

  const [confirmUncertain, setConfirmUncertain] =
    useState(false);

  const [secondsLeft, setSecondsLeft] =
    useState(0);

  const [rowFilter, setRowFilter] =
    useState<ImportRowStatus | "ALL">("ALL");

  const [search, setSearch] =
    useState("");

  const [previewPage, setPreviewPage] =
    useState(1);

  const [selectedRow, setSelectedRow] =
    useState<ImportRow | null>(null);

  const [history, setHistory] =
    useState<ImportHistoryResponse>(EMPTY_HISTORY);

  const [historyLoading, setHistoryLoading] =
    useState(false);

  const [historyPage, setHistoryPage] =
    useState(1);

  const [historyFilter, setHistoryFilter] =
    useState<ImportHistoryStatus | "ALL">("ALL");

  const [historyDetails, setHistoryDetails] =
    useState<ImportHistoryDetails | null>(null);

  const [detailsLoading, setDetailsLoading] =
    useState(false);

  const [downloading, setDownloading] =
    useState<string | null>(null);

  // =====================================
  // PREVIEW EXPIRATION COUNTDOWN
  // =====================================

  useEffect(() => {
    if (!preview) {
      setSecondsLeft(0);
      return;
    }

    const updateCountdown = () => {
      setSecondsLeft(
        Math.max(
          0,
          Math.ceil(
            (
              new Date(preview.expiresAt).getTime() -
              Date.now()
            ) / 1000
          )
        )
      );
    };

    updateCountdown();

    const timer = window.setInterval(
      updateCountdown,
      1000
    );

    return () => window.clearInterval(timer);
  }, [preview]);

  // =====================================
  // IMPORT HISTORY
  // =====================================

  const loadHistory = useCallback(async () => {
    historyRequestRef.current?.abort();

    const controller = new AbortController();

    historyRequestRef.current = controller;

    setHistoryLoading(true);
    setHistoryError("");

    try {
      const params = new URLSearchParams({
        page: String(historyPage),
        limit: "20",
      });

      if (historyFilter !== "ALL") {
        params.set("status", historyFilter);
      }

      const response = await authenticatedFetch(
        `/student-import/history?${params.toString()}`,
        {
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      const data: ImportHistoryResponse =
        await response.json();

      if (!controller.signal.aborted) {
        setHistory(data);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setHistoryError(errorMessage(error));
      }
    } finally {
      if (!controller.signal.aborted) {
        setHistoryLoading(false);
      }
    }
  }, [historyPage, historyFilter]);

  useEffect(() => {
    if (tab === "history") {
      void loadHistory();
    }

    return () => {
      historyRequestRef.current?.abort();
    };
  }, [tab, loadHistory]);

  useEffect(() => {
    return () => {
      detailsRequestRef.current?.abort();
    };
  }, []);

  // =====================================
  // RESET IMPORT
  // =====================================

  function resetImport() {
    if (busyRef.current) return;

    setFile(null);
    setPreview(null);
    setResult(null);
    setError("");
    setConfirmed(false);
    setConfirmUncertain(false);
    setRowFilter("ALL");
    setSearch("");
    setPreviewPage(1);
    setSelectedRow(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // =====================================
  // FILE SELECTION
  // =====================================

  function selectFile(selectedFile: File) {
    if (busyRef.current) return;

    resetImport();

    if (!selectedFile.name.toLowerCase().endsWith(".xlsx")) {
      setError("Please select a valid .xlsx Excel file.");
      return;
    }

    if (selectedFile.size === 0) {
      setError("The selected Excel file is empty.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("Excel file size must not exceed 5 MB.");
      return;
    }

    setFile(selectedFile);
  }

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      selectFile(selectedFile);
    }
  }

  function handleDrop(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
    setDragging(false);

    if (busyRef.current) return;

    const droppedFiles = event.dataTransfer.files;

    if (droppedFiles.length !== 1) {
      setError("Please upload one Excel file at a time.");
      return;
    }

    selectFile(droppedFiles[0]);
  }

  // =====================================
  // DOWNLOAD TEMPLATE
  // =====================================

  async function handleDownloadTemplate() {
    if (templateLoading) return;

    setTemplateLoading(true);
    setError("");

    try {
      await downloadFile(
        "/student-import/template",
        "SkyHub_Student_Import_Single_Row.xlsx"
      );
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setTemplateLoading(false);
    }
  }

  // =====================================
  // PREVIEW IMPORT
  // =====================================

  async function handlePreview() {
    if (!file || busyRef.current) return;

    busyRef.current = true;
    setBusy("preview");

    setError("");
    setPreview(null);
    setResult(null);
    setConfirmed(false);
    setConfirmUncertain(false);
    setRowFilter("ALL");
    setPreviewPage(1);
    setSearch("");

    try {
      const formData = new FormData();

      formData.append("file", file);

      const response = await authenticatedFetch(
        "/student-import/preview",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      const data: ImportPreview =
        await response.json();

      setPreview(data);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }

  // =====================================
  // CONFIRM IMPORT
  // =====================================

  async function handleConfirm() {
    if (
      !file ||
      !preview ||
      !confirmed ||
      preview.summary.validRows === 0 ||
      busyRef.current ||
      confirmUncertain ||
      Date.now() >=
        new Date(preview.expiresAt).getTime()
    ) {
      return;
    }

    busyRef.current = true;
    setBusy("confirm");
    setError("");

    try {
      const formData = new FormData();

      formData.append("file", file);

      formData.append(
        "previewToken",
        preview.previewToken
      );

      const response = await authenticatedFetch(
        "/student-import/confirm",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      const data: ImportResult =
        await response.json();

      setResult(data);
      setPreview(null);
      setFile(null);
      setConfirmed(false);
      setSelectedRow(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      setConfirmed(false);
      setConfirmUncertain(true);
      setError(
        `${errorMessage(error)} Check Import History before generating another preview or retrying the import.`
      );
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }

  // =====================================
  // IMPORT HISTORY DETAILS
  // =====================================

  async function handleHistoryDetails(
    importId: string
  ) {
    detailsRequestRef.current?.abort();

    const controller = new AbortController();

    detailsRequestRef.current = controller;

    setDetailsLoading(true);
    setHistoryDetails(null);
    setHistoryError("");

    try {
      const response = await authenticatedFetch(
        `/student-import/history/${encodeURIComponent(importId)}`,
        {
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      const data: ImportHistoryDetails =
        await response.json();

      if (!controller.signal.aborted) {
        setHistoryDetails(data);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setHistoryError(errorMessage(error));
      }
    } finally {
      if (!controller.signal.aborted) {
        setDetailsLoading(false);
      }
    }
  }

  // =====================================
  // DOWNLOAD ERROR REPORT
  // =====================================

  async function handleDownloadReport(
    importId: string
  ) {
    if (downloading) return;

    setDownloading(importId);
    setError("");
    setHistoryError("");

    try {
      await downloadFile(
        `/student-import/history/${encodeURIComponent(importId)}/error-report`,
        `student-import-errors-${importId}.csv`
      );
    } catch (error) {
      const message = errorMessage(error);

      if (tab === "history") {
        setHistoryError(message);
      } else {
        setError(message);
      }
    } finally {
      setDownloading(null);
    }
  }

  // =====================================
  // PREVIEW FILTERING & PAGINATION
  // =====================================

  const filteredRows =
    preview?.rows.filter((row) => {
      const matchesStatus =
        rowFilter === "ALL" ||
        row.status === rowFilter;

      const term =
        search.trim().toLowerCase();

      const matchesSearch =
        !term ||
        [
          row.student.fullName,
          row.student.phone,
          row.student.email ?? "",
          String(row.rowNumber),
        ].some((value) =>
          value.toLowerCase().includes(term)
        );

      return matchesStatus && matchesSearch;
    }) ?? [];

  const totalPreviewPages = Math.max(
    1,
    Math.ceil(
      filteredRows.length / PREVIEW_PAGE_SIZE
    )
  );

  const visibleRows = filteredRows.slice(
    (previewPage - 1) * PREVIEW_PAGE_SIZE,
    previewPage * PREVIEW_PAGE_SIZE
  );

  const countdown = `${Math.floor(
    secondsLeft / 60
  )}:${String(secondsLeft % 60).padStart(2, "0")}`;

  // =====================================
  // PAGE RENDER
  // =====================================

  return (
    <main className={styles.page}>
      <Link
        href="/admin/dashboard/student-management"
        className={styles.backLink}
      >
        ← Back to Students
      </Link>

      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>
            STUDENT MANAGEMENT
          </span>

          <h1>Bulk Import Students</h1>

          <p>
            Upload an Excel file and create multiple
            student records at once.
          </p>
        </div>

        <Link
          href="/admin/dashboard/student-profile"
          className={styles.secondaryButton}
        >
          Student 360° Profile ↗
        </Link>
      </header>

      {/* MAIN TABS */}

      <div className={styles.tabs}>
        <button
          type="button"
          disabled={!!busy}
          className={
            tab === "import"
              ? styles.activeTab
              : ""
          }
          onClick={() => setTab("import")}
        >
          Import Students
        </button>

        <button
          type="button"
          disabled={!!busy}
          className={
            tab === "history"
              ? styles.activeTab
              : ""
          }
          onClick={() => setTab("history")}
        >
          Import History
        </button>
      </div>

      {/* IMPORT TAB */}

      {tab === "import" && (
        <>
          {error && (
            <div
              className={styles.errorBox}
              role="alert"
            >
              {error}
            </div>
          )}

          <section className={styles.setupGrid}>
            <article className={styles.card}>
              <span className={styles.step}>
                STEP 01
              </span>

              <h2>Download Template</h2>

              <p className={styles.muted}>
                Use the official Excel template to
                prepare your student information.
              </p>

              <button
                type="button"
                className={styles.secondaryButton}
                onClick={handleDownloadTemplate}
                disabled={templateLoading}
              >
                {templateLoading
                  ? "Downloading..."
                  : "↓ Download Excel Template"}
              </button>
            </article>

            <article className={styles.card}>
              <span className={styles.step}>
                STEP 02
              </span>

              <h2>Prepare Your Data</h2>

              <ul className={styles.guideList}>
                <li>One student per Excel row.</li>
                <li>Full Name and Phone are required.</li>
                <li>Keep phone numbers as text.</li>
                <li>Do not change the column headers.</li>
                <li>
                  Use existing course and batch codes
                  when adding enrollments.
                </li>
              </ul>
            </article>
          </section>

          {/* UPLOAD SECTION */}

          {!result && (
            <section className={styles.card}>
              <span className={styles.step}>
                STEP 03
              </span>

              <h2>Upload Student Excel File</h2>

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx"
                onChange={handleFileChange}
                className={styles.hiddenInput}
                disabled={!!busy}
                aria-label="Select student Excel file"
              />

              <div
                className={`${styles.dropzone} ${
                  dragging ? styles.dragging : ""
                }`}
                onDragOver={(event) => {
                  event.preventDefault();

                  if (!busy) setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
              >
                <span className={styles.uploadIcon}>
                  XLSX
                </span>

                <h3>Drag & drop your Excel file</h3>

                <p>or browse from your computer</p>

                <button
                  type="button"
                  className={styles.primaryButton}
                  disabled={!!busy}
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                >
                  Browse File
                </button>

                <small>
                  .xlsx only · Max 5 MB · Up to 1,000 students
                </small>
              </div>

              {file && (
                <div className={styles.selectedFile}>
                  <div>
                    <strong>{file.name}</strong>

                    <small>
                      {formatFileSize(file.size)}
                    </small>
                  </div>

                  <button
                    type="button"
                    disabled={!!busy}
                    className={styles.textButton}
                    onClick={resetImport}
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.primaryButton}
                  disabled={!file || !!busy}
                  onClick={handlePreview}
                >
                  {busy === "preview"
                    ? "Validating Excel..."
                    : preview
                      ? "Generate New Preview"
                      : "Preview Students →"}
                </button>
              </div>
            </section>
          )}

          {/* PREVIEW SECTION */}

          {preview && (
            <section className={styles.card}>
              <div className={styles.sectionHeader}>
                <div>
                  <span className={styles.step}>
                    STEP 04
                  </span>

                  <h2>Review Import Data</h2>

                  <p className={styles.muted}>
                    Review your student records before
                    saving them to the database.
                  </p>
                </div>

                <span
                  className={
                    secondsLeft > 0
                      ? styles.expiry
                      : styles.expired
                  }
                >
                  {secondsLeft > 0
                    ? `Expires in ${countdown}`
                    : "Preview expired"}
                </span>
              </div>

              <div className={styles.metricsGrid}>
                <Metric
                  label="Total Students"
                  value={preview.summary.totalRows}
                />

                <Metric
                  label="Valid Students"
                  value={preview.summary.validRows}
                  tone="green"
                />

                <Metric
                  label="Duplicates"
                  value={preview.summary.duplicateRows}
                  tone="amber"
                />

                <Metric
                  label="Invalid Students"
                  value={preview.summary.invalidRows}
                  tone="red"
                />
              </div>

              <div className={styles.recordSummary}>
                <h3>Expected Database Records</h3>

                <div className={styles.recordGrid}>
                  <Metric
                    label="Students"
                    value={preview.summary.expectedStudents}
                  />

                  <Metric
                    label="Admissions"
                    value={preview.summary.expectedAdmissions}
                  />

                  <Metric
                    label="Education Records"
                    value={
                      preview.summary.expectedEducationRecords
                    }
                  />

                  <Metric
                    label="Enrollments"
                    value={
                      preview.summary.expectedEnrollments
                    }
                  />
                </div>
              </div>

              <div className={styles.filters}>
                <input
                  type="search"
                  placeholder="Search name, phone or row..."
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPreviewPage(1);
                  }}
                  aria-label="Search preview students"
                />

                <select
                  value={rowFilter}
                  aria-label="Filter preview status"
                  onChange={(event) => {
                    setRowFilter(
                      event.target.value as
                        ImportRowStatus | "ALL"
                    );

                    setPreviewPage(1);
                  }}
                >
                  <option value="ALL">
                    All Status
                  </option>

                  <option value="VALID">
                    Valid
                  </option>

                  <option value="DUPLICATE">
                    Duplicate
                  </option>

                  <option value="INVALID">
                    Invalid
                  </option>
                </select>
              </div>

              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Row</th>
                      <th>Student Name</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Education</th>
                      <th>Courses</th>
                      <th>Status</th>
                      <th>Details</th>
                    </tr>
                  </thead>

                  <tbody>
                    {visibleRows.map((row) => (
                      <tr key={row.rowNumber}>
                        <td>{row.rowNumber}</td>

                        <td>
                          <strong>
                            {row.student.fullName || "—"}
                          </strong>
                        </td>

                        <td>
                          {row.student.phone || "—"}
                        </td>

                        <td>
                          {row.student.email || "—"}
                        </td>

                        <td>{row.educations.length}</td>

                        <td>{row.enrollments.length}</td>

                        <td>
                          <StatusBadge
                            status={row.status}
                          />
                        </td>

                        <td>
                          <button
                            type="button"
                            className={styles.textButton}
                            onClick={() =>
                              setSelectedRow(row)
                            }
                          >
                            View
                            {row.errors.length > 0
                              ? ` (${row.errors.length})`
                              : ""}
                          </button>
                        </td>
                      </tr>
                    ))}

                    {visibleRows.length === 0 && (
                      <tr>
                        <td
                          colSpan={8}
                          className={styles.empty}
                        >
                          No matching student records.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className={styles.pagination}>
                <span>
                  {filteredRows.length} matching records
                </span>

                <div>
                  <button
                    type="button"
                    disabled={previewPage <= 1}
                    onClick={() =>
                      setPreviewPage((page) => page - 1)
                    }
                  >
                    Previous
                  </button>

                  <span>
                    {previewPage} / {totalPreviewPages}
                  </span>

                  <button
                    type="button"
                    disabled={
                      previewPage >= totalPreviewPages
                    }
                    onClick={() =>
                      setPreviewPage((page) => page + 1)
                    }
                  >
                    Next
                  </button>
                </div>
              </div>

              {/* CONFIRMATION */}

              <div className={styles.confirmBox}>
                <h3>Confirm Student Import</h3>

                <p>
                  Valid students will be added to the
                  existing student database. Duplicate
                  and invalid rows will be skipped.
                  Existing student records will not
                  be overwritten by this import.
                </p>

                {secondsLeft === 0 && (
                  <div className={styles.errorBox}>
                    Preview expired. Generate a new
                    preview before importing.
                  </div>
                )}

                {preview.summary.validRows === 0 && (
                  <div className={styles.errorBox}>
                    No valid students are available
                    for import.
                  </div>
                )}

                <label className={styles.confirmLabel}>
                  <input
                    type="checkbox"
                    checked={confirmed}
                    disabled={
                      !!busy ||
                      confirmUncertain ||
                      secondsLeft === 0 ||
                      preview.summary.validRows === 0
                    }
                    onChange={(event) =>
                      setConfirmed(event.target.checked)
                    }
                  />

                  <span>
                    I have reviewed the student
                    information and confirm this import.
                  </span>
                </label>

                <button
                  type="button"
                  className={styles.primaryButton}
                  disabled={
                    !confirmed ||
                    !!busy ||
                    confirmUncertain ||
                    secondsLeft === 0 ||
                    preview.summary.validRows === 0
                  }
                  onClick={handleConfirm}
                >
                  {busy === "confirm"
                    ? "Importing Students..."
                    : `Confirm Import — ${preview.summary.validRows} Students`}
                </button>

                {busy === "confirm" && (
                  <p
                    className={styles.muted}
                    role="status"
                  >
                    Database import is in progress.
                    Avoid closing or refreshing this page.
                  </p>
                )}
              </div>
            </section>
          )}

          {/* SUCCESS RESULT */}

          {result && (
            <section className={styles.card}>
              <div
                className={styles.successMessage}
                role="status"
              >
                <span className={styles.successIcon}>
                  ✓
                </span>

                <div>
                  <h2>Import Successful</h2>
                  <p>{result.message}</p>
                </div>
              </div>

              <div className={styles.metricsGrid}>
                <Metric
                  label="Total Rows"
                  value={result.summary.totalRows}
                />

                <Metric
                  label="Imported"
                  value={result.summary.successfulRows}
                  tone="green"
                />

                <Metric
                  label="Duplicates"
                  value={result.summary.duplicateRows}
                  tone="amber"
                />

                <Metric
                  label="Failed"
                  value={result.summary.failedRows}
                  tone="red"
                />
              </div>

              <div className={styles.recordSummary}>
                <h3>Created Database Records</h3>

                <div className={styles.recordGrid}>
                  <Metric
                    label="Students"
                    value={result.summary.createdStudents}
                  />

                  <Metric
                    label="Admissions"
                    value={result.summary.createdAdmissions}
                  />

                  <Metric
                    label="Education Records"
                    value={
                      result.summary.createdEducationRecords
                    }
                  />

                  <Metric
                    label="Enrollments"
                    value={result.summary.createdEnrollments}
                  />
                </div>
              </div>

              <p className={styles.muted}>
                Completed: {formatDate(result.completedAt)}
              </p>

              <div className={styles.actions}>
                <Link
                  className={styles.primaryButton}
                  href="/admin/dashboard/student-management"
                >
                  View Students →
                </Link>

                <Link
                  className={styles.secondaryButton}
                  href="/admin/dashboard/student-profile"
                >
                  Open Student 360°
                </Link>

                {result.errors.length > 0 && (
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    disabled={!!downloading}
                    onClick={() =>
                      handleDownloadReport(result.importId)
                    }
                  >
                    Download Error Report
                  </button>
                )}

                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={resetImport}
                >
                  Import Another File
                </button>
              </div>
            </section>
          )}
        </>
      )}

      {/* IMPORT HISTORY TAB */}

      {tab === "history" && (
        <section className={styles.card}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Import History</h2>

              <p className={styles.muted}>
                Review previous student imports.
              </p>
            </div>

            <button
              type="button"
              className={styles.secondaryButton}
              disabled={historyLoading}
              onClick={loadHistory}
            >
              {historyLoading
                ? "Refreshing..."
                : "Refresh"}
            </button>
          </div>

          {historyError && (
            <div
              className={styles.errorBox}
              role="alert"
            >
              {historyError}
            </div>
          )}

          <div className={styles.filters}>
            <select
              value={historyFilter}
              aria-label="Filter import history"
              onChange={(event) => {
                setHistoryFilter(
                  event.target.value as
                    ImportHistoryStatus | "ALL"
                );

                setHistoryPage(1);
              }}
            >
              <option value="ALL">
                All Status
              </option>

              <option value="COMPLETED">
                Completed
              </option>

              <option value="PARTIAL">
                Partial
              </option>

              <option value="FAILED">
                Failed
              </option>

              <option value="PROCESSING">
                Processing
              </option>
            </select>
          </div>

          {historyLoading ? (
            <div className={styles.empty}>
              Loading import history...
            </div>
          ) : (
            <>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>File Name</th>
                      <th>Import Date</th>
                      <th>Total</th>
                      <th>Imported</th>
                      <th>Duplicate</th>
                      <th>Failed</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {history.data.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.fileName}</strong>
                        </td>

                        <td>
                          {formatDate(item.createdAt)}
                        </td>

                        <td>{item.totalRows}</td>

                        <td className={styles.green}>
                          {item.successfulRows}
                        </td>

                        <td className={styles.amber}>
                          {item.duplicateRows}
                        </td>

                        <td className={styles.red}>
                          {item.failedRows}
                        </td>

                        <td>
                          <StatusBadge
                            status={item.status}
                          />
                        </td>

                        <td>
                          <div className={styles.tableActions}>
                            <button
                              type="button"
                              className={styles.textButton}
                              disabled={detailsLoading}
                              onClick={() =>
                                handleHistoryDetails(
                                  item.importId
                                )
                              }
                            >
                              Details
                            </button>

                            {item.status !== "PROCESSING" &&
                              (
                                item.duplicateRows > 0 ||
                                item.failedRows > 0
                              ) && (
                                <button
                                  type="button"
                                  className={styles.textButton}
                                  disabled={!!downloading}
                                  onClick={() =>
                                    handleDownloadReport(
                                      item.importId
                                    )
                                  }
                                >
                                  CSV
                                </button>
                              )}
                          </div>
                        </td>
                      </tr>
                    ))}

                    {history.data.length === 0 && (
                      <tr>
                        <td
                          colSpan={8}
                          className={styles.empty}
                        >
                          No import history found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className={styles.pagination}>
                <span>
                  {history.meta.total} import records
                </span>

                <div>
                  <button
                    type="button"
                    disabled={!history.meta.hasPreviousPage}
                    onClick={() =>
                      setHistoryPage((page) =>
                        Math.max(1, page - 1)
                      )
                    }
                  >
                    Previous
                  </button>

                  <span>
                    {history.meta.page} /{" "}
                    {Math.max(1, history.meta.totalPages)}
                  </span>

                  <button
                    type="button"
                    disabled={!history.meta.hasNextPage}
                    onClick={() =>
                      setHistoryPage((page) => page + 1)
                    }
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {/* STUDENT PREVIEW DETAILS */}

      {selectedRow && (
        <div className={styles.detailsPanel}>
          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.step}>
                EXCEL ROW {selectedRow.rowNumber}
              </span>

              <h2>
                {selectedRow.student.fullName ||
                  "Student Details"}
              </h2>
            </div>

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => setSelectedRow(null)}
            >
              Close
            </button>
          </div>

          <StatusBadge status={selectedRow.status} />

          <h3>Personal Information</h3>

          <dl className={styles.detailsGrid}>
            {Object.entries(selectedRow.student).map(
              ([key, value]) => (
                <div key={key}>
                  <dt>
                    {key.replace(/([A-Z])/g, " $1")}
                  </dt>

                  <dd>
                    {key === "isActive"
                      ? value
                        ? "Active"
                        : "Inactive"
                      : String(value ?? "—")}
                  </dd>
                </div>
              )
            )}
          </dl>

          {selectedRow.admission && (
            <>
              <h3>Admission Information</h3>

              <dl className={styles.detailsGrid}>
                {Object.entries(
                  selectedRow.admission
                ).map(([key, value]) => (
                  <div key={key}>
                    <dt>
                      {key.replace(/([A-Z])/g, " $1")}
                    </dt>

                    <dd>{value ?? "—"}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}

          {selectedRow.educations.length > 0 && (
            <>
              <h3>Education Records</h3>

              {selectedRow.educations.map(
                (education, index) => (
                  <div
                    key={index}
                    className={styles.detailRecord}
                  >
                    <strong>
                      {education.qualification}
                    </strong>

                    <p>
                      {education.institution || "—"} ·{" "}
                      {education.passingYear || "—"} ·{" "}
                      Result: {education.result || "—"}
                    </p>

                    <p>
                      Board / University:{" "}
                      {education.boardOrUniversity || "—"}
                    </p>

                    <p>
                      Subject / Group:{" "}
                      {education.subjectOrGroup || "—"}
                    </p>
                  </div>
                )
              )}
            </>
          )}

          {selectedRow.enrollments.length > 0 && (
            <>
              <h3>Course Enrollments</h3>

              {selectedRow.enrollments.map(
                (enrollment, index) => (
                  <div
                    key={index}
                    className={styles.detailRecord}
                  >
                    <strong>
                      {enrollment.courseCode} /{" "}
                      {enrollment.batchCode}
                    </strong>

                    <p>
                      {enrollment.status} · Fee: ৳
                      {enrollment.feeAtEnrollment}
                    </p>

                    <p>
                      Enrolled: {enrollment.enrolledOn}
                    </p>

                    <p>
                      Completed:{" "}
                      {enrollment.completedOn || "—"}
                    </p>

                    {enrollment.notes && (
                      <p>{enrollment.notes}</p>
                    )}
                  </div>
                )
              )}
            </>
          )}

          {selectedRow.errors.length > 0 && (
            <>
              <h3>Validation Errors</h3>

              <IssueList issues={selectedRow.errors} />
            </>
          )}

          {selectedRow.warnings.length > 0 && (
            <>
              <h3>Warnings</h3>

              <IssueList
                issues={selectedRow.warnings}
                warning
              />
            </>
          )}
        </div>
      )}

      {/* HISTORY DETAILS */}

      {historyDetails && tab === "history" && (
        <section className={styles.card}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Import Details</h2>

              <p className={styles.muted}>
                {historyDetails.fileName}
              </p>
            </div>

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => setHistoryDetails(null)}
            >
              Close
            </button>
          </div>

          <StatusBadge status={historyDetails.status} />

          <div className={styles.metricsGrid}>
            <Metric
              label="Imported"
              value={historyDetails.successfulRows}
              tone="green"
            />

            <Metric
              label="Duplicate"
              value={historyDetails.duplicateRows}
              tone="amber"
            />

            <Metric
              label="Failed"
              value={historyDetails.failedRows}
              tone="red"
            />

            <Metric
              label="Total"
              value={historyDetails.totalRows}
            />
          </div>

          <dl className={styles.detailsGrid}>
            <div>
              <dt>Import ID</dt>
              <dd>{historyDetails.importId}</dd>
            </div>

            <div>
              <dt>Imported By</dt>
              <dd>
                {historyDetails.importedBy?.id || "—"}
              </dd>
            </div>

            <div>
              <dt>Created At</dt>
              <dd>
                {formatDate(historyDetails.createdAt)}
              </dd>
            </div>

            <div>
              <dt>Completed At</dt>
              <dd>
                {formatDate(historyDetails.completedAt)}
              </dd>
            </div>
          </dl>

          <div className={styles.recordGrid}>
            <Metric
              label="Students Created"
              value={historyDetails.createdStudents}
            />

            <Metric
              label="Admissions Created"
              value={historyDetails.createdAdmissions}
            />

            <Metric
              label="Education Records"
              value={
                historyDetails.createdEducationRecords
              }
            />

            <Metric
              label="Enrollments Created"
              value={historyDetails.createdEnrollments}
            />
          </div>

          {historyDetails.errors.length > 0 && (
            <>
              <h3 className={styles.subHeading}>
                Import Errors
              </h3>

              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Row</th>
                      <th>Field</th>
                      <th>Error Code</th>
                      <th>Message</th>
                    </tr>
                  </thead>

                  <tbody>
                    {historyDetails.errors
                      .slice(0, 100)
                      .map((issue, index) => (
                        <tr key={index}>
                          <td>{issue.rowNumber}</td>
                          <td>{issue.field}</td>
                          <td>{issue.code}</td>
                          <td>{issue.message}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {historyDetails.errors.length > 100 && (
                <p className={styles.muted}>
                  Showing first 100 errors. Download
                  the CSV file for the complete report.
                </p>
              )}

              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={!!downloading}
                  onClick={() =>
                    handleDownloadReport(
                      historyDetails.importId
                    )
                  }
                >
                  Download Full Error Report
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </main>
  );
}
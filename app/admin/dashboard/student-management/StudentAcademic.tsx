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

import styles from "./student-academic.module.css";

// =====================================
// TYPES
// =====================================

type ResultStatus =
  | "GRADED"
  | "ABSENT"
  | "EXCUSED";

type AssessmentStatus =
  | "PUBLISHED"
  | "CLOSED";

type AcademicSummary = {
  graded: number;
  absent: number;
  excused: number;
  passed: number;
  failed: number;
  totalMarks: number;
  totalMaxMarks: number;
  percentage: number | null;
};

type AcademicHistory = {
  id: string;
  enrollmentId: string;
  status: ResultStatus;
  marksObtained: number | null;
  maxMarks: number;
  passMarks: number;
  percentage: number | null;
  passed: boolean | null;
  feedback: string | null;
  gradedById: string | null;
  gradedAt: string | null;
  updatedAt: string;

  course: {
    id: string;
    name: string;
    code: string;
  };

  batch: {
    id: string;
    batchCode: string;
  };

  assessment: {
    id: string;
    title: string;
    type: string;
    assessmentDate: string | null;
    status: AssessmentStatus;
  };
};

type AcademicReport = {
  student: {
    id: string;
    studentId: string;
    fullName: string;
  };

  summary: AcademicSummary;
  history: AcademicHistory[];
};

type Props = {
  studentId: string;
};

// =====================================
// FETCH STUDENT ACADEMIC REPORT
// =====================================

async function fetchAcademicReport(
  studentId: string
): Promise<AcademicReport> {
  const response = await authenticatedFetch(
    `/academic/students/${studentId}/report`,
    {
      method: "GET",
    }
  );

  if (!response.ok) {
    throw new Error(await readApiError(response));
  }

  return (await response.json()) as AcademicReport;
}

// =====================================
// FORMAT HELPERS
// =====================================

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

function formatPercentage(
  value: number | null | undefined
) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "N/A";
  }

  return `${Number(Number(value).toFixed(2))}%`;
}

function formatMarks(
  obtained: number | null,
  maximum: number
) {
  if (obtained === null) {
    return `— / ${maximum}`;
  }

  return `${Number(obtained)} / ${Number(maximum)}`;
}

function friendly(value: string) {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
}

// =====================================
// CALCULATE ACADEMIC SUMMARY
// =====================================

function calculateSummary(
  history: AcademicHistory[]
): AcademicSummary {
  const summary: AcademicSummary = {
    graded: 0,
    absent: 0,
    excused: 0,
    passed: 0,
    failed: 0,
    totalMarks: 0,
    totalMaxMarks: 0,
    percentage: null,
  };

  for (const record of history) {
    if (record.status === "ABSENT") {
      summary.absent++;
      continue;
    }

    if (record.status === "EXCUSED") {
      summary.excused++;
      continue;
    }

    if (
      record.status !== "GRADED" ||
      record.marksObtained === null
    ) {
      continue;
    }

    const obtained = Number(
      record.marksObtained
    );

    const maximum = Number(record.maxMarks);

    const passing = Number(record.passMarks);

    summary.graded++;

    summary.totalMarks += obtained;
    summary.totalMaxMarks += maximum;

    if (obtained >= passing) {
      summary.passed++;
    } else {
      summary.failed++;
    }
  }

  summary.totalMarks =
    Math.round(summary.totalMarks * 100) / 100;

  summary.totalMaxMarks =
    Math.round(summary.totalMaxMarks * 100) / 100;

  summary.percentage =
    summary.totalMaxMarks > 0
      ? Math.round(
          (summary.totalMarks /
            summary.totalMaxMarks) *
            10000
        ) / 100
      : null;

  return summary;
}

// =====================================
// MAIN STUDENT ACADEMIC COMPONENT
// =====================================

export default function StudentAcademic({
  studentId,
}: Props) {
  const [report, setReport] =
    useState<AcademicReport | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [courseId, setCourseId] =
    useState("");

  const [batchId, setBatchId] =
    useState("");

  const [reload, setReload] =
    useState(0);

  // =====================================
  // LOAD STUDENT RESULTS
  // =====================================

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const result =
          await fetchAcademicReport(studentId);

        if (!active) return;

        setReport(result);
      } catch (caught) {
        if (!active) return;

        setError(
          caught instanceof Error
            ? caught.message
            : "Unable to load academic results."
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
  // COURSE FILTER OPTIONS
  // =====================================

  const courseOptions = useMemo(() => {
    if (!report) return [];

    const map = new Map<
      string,
      {
        id: string;
        name: string;
      }
    >();

    for (const record of report.history) {
      map.set(record.course.id, {
        id: record.course.id,
        name: record.course.name,
      });
    }

    return Array.from(map.values()).sort(
      (a, b) => a.name.localeCompare(b.name)
    );
  }, [report]);

  // =====================================
  // BATCH FILTER OPTIONS
  // =====================================

  const batchOptions = useMemo(() => {
    if (!report) return [];

    const map = new Map<
      string,
      {
        id: string;
        name: string;
      }
    >();

    for (const record of report.history) {
      if (
        courseId &&
        record.course.id !== courseId
      ) {
        continue;
      }

      map.set(record.batch.id, {
        id: record.batch.id,
        name: record.batch.batchCode,
      });
    }

    return Array.from(map.values()).sort(
      (a, b) => a.name.localeCompare(b.name)
    );
  }, [report, courseId]);

  // =====================================
  // FILTER ACADEMIC HISTORY
  // =====================================

  const filteredHistory = useMemo(() => {
    if (!report) return [];

    return report.history.filter((record) => {
      if (
        courseId &&
        record.course.id !== courseId
      ) {
        return false;
      }

      if (
        batchId &&
        record.batch.id !== batchId
      ) {
        return false;
      }

      return true;
    });
  }, [report, courseId, batchId]);

  // =====================================
  // COMPUTE FILTERED SUMMARY
  // =====================================

  const summary = useMemo(() => {
    if (!report) {
      return calculateSummary([]);
    }

    if (!courseId && !batchId) {
      return report.summary;
    }

    return calculateSummary(filteredHistory);
  }, [
    report,
    courseId,
    batchId,
    filteredHistory,
  ]);

  // =====================================
  // LOADING / ERROR STATES
  // =====================================

  if (loading && !report) {
    return (
      <div className={styles.loading}>
        Loading student academic results...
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
  // ACADEMIC PROFILE UI
  // =====================================

  return (
    <div className={styles.root}>
      {/* HEADER */}

      <div className={styles.header}>
        <div>
          <h3>Academic Performance</h3>

          <p>
            Assessment results, marks,
            performance summary and feedback.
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

      {/* COURSE / BATCH FILTERS */}

      <div className={styles.filters}>
        <label className={styles.field}>
          Course

          <select
            value={courseId}
            onChange={(event) => {
              setCourseId(event.target.value);
              setBatchId("");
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
            onChange={(event) =>
              setBatchId(event.target.value)
            }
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

      {/* PERFORMANCE SUMMARY */}

      <div className={styles.summaryGrid}>
        <div
          className={`${styles.statCard} ${styles.highlight}`}
        >
          <span>Overall Performance</span>

          <strong>
            {formatPercentage(summary.percentage)}
          </strong>

          <small>Based on graded assessments</small>
        </div>

        <div className={styles.statCard}>
          <span>Graded</span>

          <strong>{summary.graded}</strong>

          <small>Completed assessments</small>
        </div>

        <div className={styles.statCard}>
          <span>Passed</span>

          <strong>{summary.passed}</strong>

          <small>Successful results</small>
        </div>

        <div className={styles.statCard}>
          <span>Failed</span>

          <strong>{summary.failed}</strong>

          <small>Below pass marks</small>
        </div>

        <div className={styles.statCard}>
          <span>Absent</span>

          <strong>{summary.absent}</strong>

          <small>Missed assessments</small>
        </div>

        <div className={styles.statCard}>
          <span>Excused</span>

          <strong>{summary.excused}</strong>

          <small>Approved exemptions</small>
        </div>
      </div>

      {/* TOTAL MARKS */}

      <div className={styles.marksSummary}>
        <div>
          <span>Total Obtained Marks</span>

          <strong>
            {Number(summary.totalMarks)}
            {" / "}
            {Number(summary.totalMaxMarks)}
          </strong>
        </div>

        <div>
          <span>Published Result Records</span>

          <strong>{filteredHistory.length}</strong>
        </div>
      </div>

      {/* ACADEMIC HISTORY */}

      <div className={styles.sectionHeader}>
        <div>
          <h3>Academic Results History</h3>

          <p>
            Published and closed assessment records.
          </p>
        </div>

        <span className={styles.count}>
          {filteredHistory.length} Record(s)
        </span>
      </div>

      {filteredHistory.length === 0 ? (
        <div className={styles.empty}>
          <strong>No academic results found.</strong>

          <p>
            Results will appear here after
            assessment marks are entered and
            the assessment is published.
          </p>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Assessment</th>
                <th>Course / Batch</th>
                <th>Marks</th>
                <th>Percentage</th>
                <th>Result</th>
                <th>Feedback</th>
              </tr>
            </thead>

            <tbody>
              {filteredHistory.map((record) => {
                const isGraded =
                  record.status === "GRADED" &&
                  record.marksObtained !== null;

                const resultLabel = isGraded
                  ? record.passed
                    ? "PASS"
                    : "FAIL"
                  : record.status;

                const statusStyle =
                  resultLabel === "PASS"
                    ? styles.pass
                    : resultLabel === "FAIL"
                      ? styles.fail
                      : resultLabel === "ABSENT"
                        ? styles.absent
                        : styles.excused;

                return (
                  <tr key={record.id}>
                    <td>
                      {formatDate(
                        record.assessment.assessmentDate
                      )}
                    </td>

                    <td>
                      <strong>
                        {record.assessment.title}
                      </strong>

                      <small className={styles.subline}>
                        {friendly(
                          record.assessment.type
                        )}
                      </small>
                    </td>

                    <td>
                      <strong>
                        {record.course.name}
                      </strong>

                      <small className={styles.subline}>
                        {record.batch.batchCode}
                      </small>
                    </td>

                    <td>
                      {formatMarks(
                        record.marksObtained,
                        record.maxMarks
                      )}
                    </td>

                    <td>
                      {isGraded
                        ? formatPercentage(
                            record.percentage
                          )
                        : "—"}
                    </td>

                    <td>
                      <span
                        className={`${styles.status} ${statusStyle}`}
                      >
                        {resultLabel}
                      </span>
                    </td>

                    <td className={styles.feedback}>
                      {record.feedback || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className={styles.notice}>
        Academic percentages are calculated from
        graded assessments only. ABSENT and EXCUSED
        assessments are excluded. Draft assessment
        results remain hidden until publication.
      </p>
    </div>
  );
}
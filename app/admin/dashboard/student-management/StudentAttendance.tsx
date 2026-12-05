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

import styles from "./student-attendance.module.css";

// =====================================
// TYPES
// =====================================

type AttendanceStatus =
  | "PRESENT"
  | "ABSENT"
  | "LATE"
  | "EXCUSED";

type AttendanceSummary = {
  present: number;
  absent: number;
  late: number;
  excused: number;
  totalMarked: number;
  countedClasses: number;
  attendedClasses: number;
  attendancePercentage: number | null;
};

type AttendanceHistory = {
  id: string;
  enrollmentId: string;
  attendanceStatus: AttendanceStatus;
  remarks: string | null;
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

  session: {
    id: string;
    sessionDate: string;
    startTime: string | null;
    endTime: string | null;
    topic: string;
    status: string;
  };
};

type AttendanceReport = {
  student: {
    id: string;
    studentId: string;
    fullName: string;
  };

  summary: AttendanceSummary;
  history: AttendanceHistory[];
};

type Props = {
  studentId: string;
};

// =====================================
// API HELPERS
// =====================================

async function fetchAttendance(
  studentId: string
): Promise<AttendanceReport> {
  const response = await authenticatedFetch(
    `/attendance/students/${studentId}/report`,
    {
      method: "GET",
    }
  );

  if (!response.ok) {
    throw new Error(await readApiError(response));
  }

  return (await response.json()) as AttendanceReport;
}

// =====================================
// FORMAT HELPERS
// =====================================

function formatDate(value: string) {
  const date = new Date(value);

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
  value: number | null
) {
  if (value === null) return "N/A";

  return `${value.toFixed(2).replace(/\.?0+$/, "")}%`;
}

function calculateSummary(
  history: AttendanceHistory[]
): AttendanceSummary {
  const counts = {
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
  };

  for (const record of history) {
    switch (record.attendanceStatus) {
      case "PRESENT":
        counts.present++;
        break;

      case "ABSENT":
        counts.absent++;
        break;

      case "LATE":
        counts.late++;
        break;

      case "EXCUSED":
        counts.excused++;
        break;
    }
  }

  const countedClasses =
    counts.present +
    counts.absent +
    counts.late;

  const attendedClasses =
    counts.present + counts.late;

  const totalMarked =
    countedClasses + counts.excused;

  const attendancePercentage =
    countedClasses > 0
      ? Math.round(
          (attendedClasses / countedClasses) *
            10000
        ) / 100
      : null;

  return {
    ...counts,
    totalMarked,
    countedClasses,
    attendedClasses,
    attendancePercentage,
  };
}

// =====================================
// MAIN COMPONENT
// =====================================

export default function StudentAttendance({
  studentId,
}: Props) {
  const [report, setReport] =
    useState<AttendanceReport | null>(null);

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
  // LOAD STUDENT ATTENDANCE
  // =====================================

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const result =
          await fetchAttendance(studentId);

        if (!active) return;

        setReport(result);
      } catch (caught) {
        if (!active) return;

        setError(
          caught instanceof Error
            ? caught.message
            : "Unable to load attendance."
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
  // BATCH OPTIONS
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
  // FILTER ATTENDANCE HISTORY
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
  // ATTENDANCE SUMMARY
  // =====================================

  const summary = useMemo(() => {
    if (!report) {
      return calculateSummary([]);
    }

    if (!courseId && !batchId) {
      return report.summary;
    }

    return calculateSummary(filteredHistory);
  }, [report, filteredHistory, courseId, batchId]);

  // =====================================
  // LOADING / ERROR STATES
  // =====================================

  if (loading && !report) {
    return (
      <div className={styles.loading}>
        Loading student attendance...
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
  // COMPONENT UI
  // =====================================

  return (
    <div className={styles.root}>
      {/* HEADER */}

      <div className={styles.header}>
        <div>
          <h3>Student Attendance</h3>

          <p>
            View class attendance, performance
            and attendance history.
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
        <div className={styles.error}>
          {error}
        </div>
      )}

      {/* FILTERS */}

      <div className={styles.filters}>
        <label>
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

        <label>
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

      {/* SUMMARY CARDS */}

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <span>Attendance</span>

          <strong className={styles.percentage}>
            {formatPercentage(
              summary.attendancePercentage
            )}
          </strong>

          <small>Overall Attendance Rate</small>
        </div>

        <div className={styles.summaryCard}>
          <span>Present</span>
          <strong>{summary.present}</strong>
          <small>Classes Attended</small>
        </div>

        <div className={styles.summaryCard}>
          <span>Absent</span>
          <strong>{summary.absent}</strong>
          <small>Classes Missed</small>
        </div>

        <div className={styles.summaryCard}>
          <span>Late</span>
          <strong>{summary.late}</strong>
          <small>Late Arrivals</small>
        </div>

        <div className={styles.summaryCard}>
          <span>Excused</span>
          <strong>{summary.excused}</strong>
          <small>Approved Absences</small>
        </div>
      </div>

      {/* ATTENDANCE HISTORY */}

      <div className={styles.historyHeader}>
        <h4>Attendance History</h4>

        <span>
          {filteredHistory.length} Record(s)
        </span>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Course / Batch</th>
              <th>Class Topic</th>
              <th>Status</th>
              <th>Remarks</th>
            </tr>
          </thead>

          <tbody>
            {filteredHistory.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className={styles.empty}
                >
                  No attendance records found
                  for the selected filters.
                </td>
              </tr>
            ) : (
              filteredHistory.map((record) => (
                <tr key={record.id}>
                  <td>
                    {formatDate(
                      record.session.sessionDate
                    )}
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
                    {record.session.topic}
                  </td>

                  <td>
                    <span
                      className={`${styles.status} ${
                        record.attendanceStatus === "PRESENT"
                          ? styles.present
                          : record.attendanceStatus === "ABSENT"
                            ? styles.absent
                            : record.attendanceStatus === "LATE"
                              ? styles.late
                              : styles.excused
                      }`}
                    >
                      {record.attendanceStatus}
                    </span>
                  </td>

                  <td>
                    {record.remarks || "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ATTENDANCE NOTE */}

      <div className={styles.notice}>
        <strong>Attendance Calculation</strong>

        <p>
          Present and Late classes count as
          attended. Excused and unmarked
          classes are excluded from the
          attendance percentage.
        </p>
      </div>

      <a
        className={styles.manageLink}
        href="/admin/dashboard/attendance-management"
      >
        Open Attendance Management
        <span aria-hidden="true"> →</span>
      </a>
    </div>
  );
}
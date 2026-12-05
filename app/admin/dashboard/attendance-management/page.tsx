
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";

import {
  authenticatedFetch,
  readApiError as errorMessage,
} from "../../lib/admin-auth";

import styles from "./attendance-management.module.css";

type AttendanceStatus =
  | "PRESENT"
  | "ABSENT"
  | "LATE"
  | "EXCUSED";

type SessionStatus =
  | "SCHEDULED"
  | "COMPLETED"
  | "CANCELLED";

type Tab = "sessions" | "reports";

type Course = {
  id: string;
  code: string;
  name: string;
  status: string;
};

type Batch = {
  id: string;
  batchCode: string;
  title: string | null;
  status: string;
  course: Course;
};

type Student = {
  id: string;
  studentId: string;
  fullName: string;
};

type Session = {
  id: string;
  sessionDate: string;
  startTime: string | null;
  endTime: string | null;
  topic: string;
  description: string | null;
  status: SessionStatus;
  batch: Batch;
};

type AttendanceRecord = {
  id: string;
  status: AttendanceStatus;
  remarks: string | null;
  markedById: string | null;
  updatedAt: string;
};

type RosterStudent = {
  enrollmentId: string;
  enrollmentStatus: string;
  student: Student & { phone: string };
  canMark: boolean;
  attendance: AttendanceRecord | null;
};

type Roster = {
  session: Session;
  students: RosterStudent[];
  totalStudents: number;
  markedStudents: number;
};

type AttendanceEntry = {
  status: AttendanceStatus | "";
  remarks: string;
};

type SessionForm = {
  batchId: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  topic: string;
  description: string;
  status: SessionStatus;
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

type BatchReportStudent = AttendanceSummary & {
  studentId: string;
  fullName: string;
  enrollmentId: string;
  enrollmentStatus: string;
};

type BatchReport = {
  batch: {
    id: string;
    batchCode: string;
    title: string | null;
    course: {
      id: string;
      name: string;
    };
  };
  totalSessions: number;
  totalStudents: number;
  students: BatchReportStudent[];
};

type StudentReport = {
  student: Student;
  summary: AttendanceSummary;
  history: {
    id: string;
    attendanceStatus: AttendanceStatus;
    remarks: string | null;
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
      topic: string;
      status: SessionStatus;
    };
  }[];
};

const attendanceOptions: AttendanceStatus[] = [
  "PRESENT",
  "ABSENT",
  "LATE",
  "EXCUSED",
];

const emptyForm: SessionForm = {
  batchId: "",
  sessionDate: "",
  startTime: "",
  endTime: "",
  topic: "",
  description: "",
  status: "SCHEDULED",
};

function friendly(value: string) {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value?: string | null) {
  if (!value) return "—";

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

function percentage(value: number | null) {
  return value === null
    ? "N/A"
    : `${value.toFixed(2).replace(/\.?0+$/, "")}%`;
}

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

function initialMarks(roster: Roster) {
  const result: Record<string, AttendanceEntry> = {};

  for (const row of roster.students) {
    result[row.enrollmentId] = {
      status: row.attendance?.status || "",
      remarks: row.attendance?.remarks || "",
    };
  }

  return result;
}

export default function AttendanceManagementPage() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [accessError, setAccessError] = useState("");

  const [tab, setTab] = useState<Tab>("sessions");

  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");

  const [sessions, setSessions] = useState<Session[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SessionForm>({ ...emptyForm });
  const [modalError, setModalError] = useState("");

  const [selectedSession, setSelectedSession] =
    useState<Session | null>(null);
  const [roster, setRoster] = useState<Roster | null>(null);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [marks, setMarks] = useState<
    Record<string, AttendanceEntry>
  >({});

  const [batchReport, setBatchReport] =
    useState<BatchReport | null>(null);
  const [studentReport, setStudentReport] =
    useState<StudentReport | null>(null);
  const [reportStudentId, setReportStudentId] = useState("");
  const [reportLoading, setReportLoading] = useState(false);

  // =====================================
  // AUTHENTICATION
  // =====================================

  useEffect(() => {
    let active = true;

    async function verify() {
      try {
        const session = await api<{
          role?: string;
          user?: { role?: string };
        }>("/auth/session");

        const role = session.user?.role ?? session.role;

        if (role !== "SUPER_ADMIN" && role !== "ADMIN") {
          throw new Error(
            "You do not have permission to manage attendance."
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
  // LOAD COURSES, BATCHES, STUDENTS
  // =====================================

  useEffect(() => {
    if (!authorized) return;

    let active = true;

    async function loadOptions() {
      try {
        const [courseResult, batchResult, studentResult] =
          await Promise.all([
            api<Paginated<Course>>(
              "/course-management/courses?page=1&limit=100"
            ),
            api<Paginated<Batch>>(
              "/course-management/batches?page=1&limit=100"
            ),
            api<Paginated<Student>>(
              "/students?page=1&limit=100"
            ),
          ]);

        if (!active) return;

        setCourses(courseResult.data);
        setBatches(batchResult.data);
        setStudents(studentResult.data);
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load course and batch data."
          );
        }
      }
    }

    void loadOptions();

    return () => {
      active = false;
    };
  }, [authorized, refreshKey]);

  const filteredBatches = courseId
    ? batches.filter((batch) => batch.course.id === courseId)
    : batches;

  // =====================================
  // LOAD CLASS SESSIONS
  // =====================================

  const loadSessions = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "10",
    });

    if (courseId) params.set("courseId", courseId);
    if (batchId) params.set("batchId", batchId);

    return api<Paginated<Session>>(
      `/attendance/sessions?${params.toString()}`
    );
  }, [courseId, batchId, page]);

  useEffect(() => {
    if (!authorized) return;

    let active = true;

    async function load() {
      setLoading(true);

      try {
        const data = await loadSessions();

        if (!active) return;

        setSessions(data.data);
        setPagination(data.pagination);
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load class sessions."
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
  }, [authorized, loadSessions, refreshKey]);

  function refresh() {
    setRefreshKey((value) => value + 1);
  }

  function changeCourse(value: string) {
    setCourseId(value);
    setBatchId("");
    setPage(1);
    setBatchReport(null);
    setStudentReport(null);
    setReportStudentId("");
  }

  function changeBatch(value: string) {
    setBatchId(value);
    setPage(1);
    setBatchReport(null);
    setStudentReport(null);
    setReportStudentId("");
  }

  // =====================================
  // SESSION CREATE / EDIT
  // =====================================

  function newSession() {
    setEditingId(null);
    setModalError("");
    setForm({
      ...emptyForm,
      batchId,
      sessionDate: new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Dhaka",
      }),
    });
    setFormOpen(true);
  }

  function editSession(session: Session) {
    setEditingId(session.id);
    setModalError("");

    setForm({
      batchId: session.batch.id,
      sessionDate: session.sessionDate,
      startTime: session.startTime || "",
      endTime: session.endTime || "",
      topic: session.topic,
      description: session.description || "",
      status: session.status,
    });

    setFormOpen(true);
  }

  async function saveSession(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    setModalError("");
    setSaving(true);

    try {
      if (!form.batchId) {
        throw new Error("Please select a batch.");
      }

      if (
        form.startTime &&
        form.endTime &&
        form.endTime <= form.startTime
      ) {
        throw new Error("End time must be after start time.");
      }

      if (!form.topic.trim()) {
        throw new Error("Class topic is required.");
      }

      if (editingId) {
        await api(`/attendance/sessions/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify({
            sessionDate: form.sessionDate,
            startTime: form.startTime || null,
            endTime: form.endTime || null,
            topic: form.topic.trim(),
            description: form.description.trim() || null,
            status: form.status,
          }),
        });
      } else {
        await api("/attendance/sessions", {
          method: "POST",
          body: JSON.stringify({
            batchId: form.batchId,
            sessionDate: form.sessionDate,
            startTime: form.startTime || undefined,
            endTime: form.endTime || undefined,
            topic: form.topic.trim(),
            description: form.description.trim() || undefined,
          }),
        });
      }

      setFormOpen(false);
      setSuccess(
        editingId
          ? "Class session updated successfully."
          : "Class session created successfully."
      );
      setError("");
      refresh();
    } catch (caught) {
      setModalError(
        caught instanceof Error
          ? caught.message
          : "Unable to save class session."
      );
    } finally {
      setSaving(false);
    }
  }

  // =====================================
  // LOAD CLASS ROSTER
  // =====================================

  async function openRoster(session: Session) {
    setSelectedSession(session);
    setRoster(null);
    setMarks({});
    setRosterLoading(true);
    setModalError("");

    try {
      const data = await api<Roster>(
        `/attendance/sessions/${session.id}/roster`
      );

      setRoster(data);
      setMarks(initialMarks(data));
    } catch (caught) {
      setModalError(
        caught instanceof Error
          ? caught.message
          : "Unable to load student roster."
      );
    } finally {
      setRosterLoading(false);
    }
  }

  function updateMark(
    enrollmentId: string,
    key: keyof AttendanceEntry,
    value: string
  ) {
    setMarks((current) => ({
      ...current,
      [enrollmentId]: {
        ...current[enrollmentId],
        [key]: value,
      },
    }));
  }

  function markAllPresent() {
    if (!roster) return;

    setMarks((current) => {
      const updated = { ...current };

      for (const row of roster.students) {
        if (!row.canMark) continue;

        updated[row.enrollmentId] = {
          ...updated[row.enrollmentId],
          status: "PRESENT",
        };
      }

      return updated;
    });
  }

  async function saveAttendance() {
    if (!roster || !selectedSession || saving) return;

    setModalError("");

    const changed = roster.students
      .filter((row) => row.canMark)
      .filter((row) => {
        const mark = marks[row.enrollmentId];

        if (!mark?.status) return false;

        return (
          mark.status !== row.attendance?.status ||
          mark.remarks.trim() !==
            (row.attendance?.remarks || "").trim()
        );
      })
      .map((row) => ({
        enrollmentId: row.enrollmentId,
        status: marks[row.enrollmentId].status,
        remarks: marks[row.enrollmentId].remarks.trim(),
      }));

    if (changed.length === 0) {
      setModalError(
        "No new attendance changes to save. Select a status first."
      );
      return;
    }

    if (changed.length > 300) {
      setModalError(
        "Maximum 300 attendance records per request."
      );
      return;
    }

    setSaving(true);

    try {
      const response = await api<{
        message: string;
        roster: Roster;
      }>(
        `/attendance/sessions/${selectedSession.id}/mark`,
        {
          method: "POST",
          body: JSON.stringify({ records: changed }),
        }
      );

      setRoster(response.roster);
      setMarks(initialMarks(response.roster));
      setSuccess("Student attendance saved successfully.");
      setModalError("");
      setBatchReport(null);
      setStudentReport(null);
    } catch (caught) {
      setModalError(
        caught instanceof Error
          ? caught.message
          : "Unable to save attendance."
      );
    } finally {
      setSaving(false);
    }
  }

  // =====================================
  // BATCH REPORT
  // =====================================

  async function loadBatchReport() {
    if (!batchId) {
      setError("Select a batch to generate its report.");
      return;
    }

    setReportLoading(true);
    setError("");
    setStudentReport(null);

    try {
      const data = await api<BatchReport>(
        `/attendance/batches/${batchId}/report`
      );

      setBatchReport(data);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to load batch report."
      );
    } finally {
      setReportLoading(false);
    }
  }

  // =====================================
  // STUDENT REPORT
  // =====================================

  async function loadStudentReport(studentId: string) {
    if (!studentId) return;

    setReportLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (courseId) params.set("courseId", courseId);
      if (batchId) params.set("batchId", batchId);

      const query = params.toString();

      const data = await api<StudentReport>(
        `/attendance/students/${studentId}/report${
          query ? `?${query}` : ""
        }`
      );

      setStudentReport(data);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to load student report."
      );
    } finally {
      setReportLoading(false);
    }
  }

  // =====================================
  // ACCESS STATES
  // =====================================

  if (checking) {
    return (
      <main className={styles.center}>
        Checking Attendance Management access...
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className={styles.center}>
        <div className={styles.card}>
          <h2>Access Restricted</h2>
          <p>{accessError}</p>
          <button
            className={styles.primary}
            onClick={() => router.push("/admin/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>
      </main>
    );
  }

  // =====================================
  // MAIN PAGE
  // =====================================

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>
              SKYHUB ACADEMY MANAGEMENT SYSTEM
            </p>
            <h1>Attendance Management</h1>
            <p className={styles.subtitle}>
              Manage class sessions, record student attendance,
              and monitor batch performance.
            </p>
          </div>

          <div className={styles.headerActions}>
            <button
              className={styles.secondary}
              onClick={() =>
                router.push("/admin/dashboard/course-management")
              }
            >
              Course & Batch
            </button>
            <button
              className={styles.secondary}
              onClick={() => router.push("/admin/dashboard")}
            >
              ← Dashboard
            </button>
          </div>
        </header>

        <section className={styles.filters}>
          <label className={styles.field}>
            Select Course
            <select
              value={courseId}
              onChange={(event) => changeCourse(event.target.value)}
            >
              <option value="">All Courses</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            Select Batch
            <select
              value={batchId}
              onChange={(event) => changeBatch(event.target.value)}
            >
              <option value="">All Batches</option>
              {filteredBatches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.batchCode} — {batch.course.name}
                </option>
              ))}
            </select>
          </label>
        </section>

        <section className={styles.card}>
          <div className={styles.tabs}>
            <button
              className={
                tab === "sessions" ? styles.activeTab : ""
              }
              onClick={() => setTab("sessions")}
            >
              Class Sessions
            </button>
            <button
              className={
                tab === "reports" ? styles.activeTab : ""
              }
              onClick={() => setTab("reports")}
            >
              Attendance Reports
            </button>
          </div>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className={styles.success} role="status">
              {success}
            </p>
          )}

          {/* =====================================
              CLASS SESSIONS
          ===================================== */}

          {tab === "sessions" && (
            <>
              <div className={styles.sectionHeader}>
                <div>
                  <h2>Class Sessions</h2>
                  <p className={styles.subtitle}>
                    Create sessions and mark attendance
                    for enrolled students.
                  </p>
                </div>

                <div className={styles.headerActions}>
                  <button
                    className={styles.secondary}
                    onClick={refresh}
                    disabled={loading}
                  >
                    Refresh
                  </button>

                  <button
                    className={styles.primary}
                    onClick={newSession}
                  >
                    + Create Class Session
                  </button>
                </div>
              </div>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Class Date</th>
                      <th>Course / Batch</th>
                      <th>Topic</th>
                      <th>Time</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {sessions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className={styles.empty}
                        >
                          {loading
                            ? "Loading class sessions..."
                            : "No class sessions found."}
                        </td>
                      </tr>
                    ) : (
                      sessions.map((session) => (
                        <tr key={session.id}>
                          <td>
                            <strong>
                              {formatDate(session.sessionDate)}
                            </strong>
                          </td>

                          <td>
                            <strong>
                              {session.batch.batchCode}
                            </strong>
                            <small className={styles.subline}>
                              {session.batch.course.name}
                            </small>
                          </td>

                          <td>
                            <strong>{session.topic}</strong>
                          </td>

                          <td>
                            {session.startTime || "—"}
                            {session.endTime
                              ? ` – ${session.endTime}`
                              : ""}
                          </td>

                          <td>
                            <span
                              className={`${styles.badge} ${
                                session.status === "COMPLETED"
                                  ? styles.green
                                  : session.status === "CANCELLED"
                                    ? styles.red
                                    : styles.blue
                              }`}
                            >
                              {friendly(session.status)}
                            </span>
                          </td>

                          <td>
                            <div className={styles.actionRow}>
                              <button
                                className={styles.smallButton}
                                onClick={() =>
                                  void openRoster(session)
                                }
                              >
                                Attendance
                              </button>

                              <button
                                className={styles.smallButton}
                                onClick={() => editSession(session)}
                              >
                                Edit
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className={styles.pagination}>
                <span>
                  {pagination.total} Session(s) · Page {page} of{" "}
                  {Math.max(1, pagination.totalPages)}
                </span>

                <div className={styles.actionRow}>
                  <button
                    disabled={page <= 1 || loading}
                    onClick={() => setPage((value) => value - 1)}
                  >
                    Previous
                  </button>
                  <button
                    disabled={
                      loading || page >= pagination.totalPages
                    }
                    onClick={() => setPage((value) => value + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}

          {/* =====================================
              ATTENDANCE REPORTS
          ===================================== */}

          {tab === "reports" && (
            <>
              <div className={styles.sectionHeader}>
                <div>
                  <h2>Attendance Reports</h2>
                  <p className={styles.subtitle}>
                    View batch summaries and individual
                    student attendance history.
                  </p>
                </div>
              </div>

              <div className={styles.reportControls}>
                <button
                  className={styles.primary}
                  disabled={reportLoading || !batchId}
                  onClick={() => void loadBatchReport()}
                >
                  {reportLoading
                    ? "Loading..."
                    : "Generate Batch Report"}
                </button>

                {!batchId && (
                  <span className={styles.muted}>
                    Select a batch above to generate a batch report.
                  </span>
                )}
              </div>

              {batchReport && (
                <div className={styles.reportBlock}>
                  <h3>
                    {batchReport.batch.course.name} —{" "}
                    {batchReport.batch.batchCode}
                  </h3>

                  <div className={styles.summaryGrid}>
                    <div className={styles.summaryCard}>
                      <span>Total Class Sessions</span>
                      <strong>{batchReport.totalSessions}</strong>
                    </div>

                    <div className={styles.summaryCard}>
                      <span>Enrolled Students</span>
                      <strong>{batchReport.totalStudents}</strong>
                    </div>
                  </div>

                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Present</th>
                          <th>Late</th>
                          <th>Absent</th>
                          <th>Excused</th>
                          <th>Attendance %</th>
                        </tr>
                      </thead>

                      <tbody>
                        {batchReport.students.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className={styles.empty}
                            >
                              No students in this batch.
                            </td>
                          </tr>
                        ) : (
                          batchReport.students.map((student) => (
                            <tr key={student.enrollmentId}>
                              <td>
                                <strong>{student.fullName}</strong>
                                <small className={styles.subline}>
                                  {student.studentId}
                                </small>
                              </td>
                              <td>{student.present}</td>
                              <td>{student.late}</td>
                              <td>{student.absent}</td>
                              <td>{student.excused}</td>
                              <td>
                                <strong>
                                  {percentage(
                                    student.attendancePercentage
                                  )}
                                </strong>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className={styles.reportBlock}>
                <h3>Individual Student Attendance</h3>

                <div className={styles.reportControls}>
                  <label className={styles.field}>
                    Select Student
                    <select
                      value={reportStudentId}
                      onChange={(event) => {
                        setReportStudentId(event.target.value);
                        setStudentReport(null);
                      }}
                    >
                      <option value="">Choose Student</option>

                      {students.map((student) => (
                        <option
                          key={student.id}
                          value={student.id}
                        >
                          {student.fullName} — {student.studentId}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    className={styles.primary}
                    disabled={!reportStudentId || reportLoading}
                    onClick={() =>
                      void loadStudentReport(reportStudentId)
                    }
                  >
                    View Student Report
                  </button>
                </div>

                {studentReport && (
                  <>
                    <h3>{studentReport.student.fullName}</h3>

                    <div className={styles.summaryGrid}>
                      <div className={styles.summaryCard}>
                        <span>Present</span>
                        <strong>
                          {studentReport.summary.present}
                        </strong>
                      </div>

                      <div className={styles.summaryCard}>
                        <span>Late</span>
                        <strong>
                          {studentReport.summary.late}
                        </strong>
                      </div>

                      <div className={styles.summaryCard}>
                        <span>Absent</span>
                        <strong>
                          {studentReport.summary.absent}
                        </strong>
                      </div>

                      <div className={styles.summaryCard}>
                        <span>Attendance</span>
                        <strong>
                          {percentage(
                            studentReport.summary
                              .attendancePercentage
                          )}
                        </strong>
                      </div>
                    </div>

                    <div className={styles.tableWrap}>
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Course / Batch</th>
                            <th>Topic</th>
                            <th>Attendance</th>
                            <th>Remarks</th>
                          </tr>
                        </thead>

                        <tbody>
                          {studentReport.history.length === 0 ? (
                            <tr>
                              <td
                                colSpan={5}
                                className={styles.empty}
                              >
                                No attendance records found.
                              </td>
                            </tr>
                          ) : (
                            studentReport.history.map((entry) => (
                              <tr key={entry.id}>
                                <td>
                                  {formatDate(
                                    entry.session.sessionDate
                                  )}
                                </td>
                                <td>
                                  <strong>
                                    {entry.course.name}
                                  </strong>
                                  <small className={styles.subline}>
                                    {entry.batch.batchCode}
                                  </small>
                                </td>
                                <td>{entry.session.topic}</td>
                                <td>
                                  {friendly(entry.attendanceStatus)}
                                </td>
                                <td>{entry.remarks || "—"}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>

              <p className={styles.notice}>
                Attendance percentage = (Present + Late) ÷
                (Present + Late + Absent) × 100.
                Excused and unmarked classes are excluded.
              </p>
            </>
          )}
        </section>
      </div>

      {/* =====================================
          CREATE / EDIT CLASS SESSION MODAL
      ===================================== */}

      {formOpen && (
        <div className={styles.overlay}>
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label="Class session form"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>
                  CLASS SESSION MANAGEMENT
                </p>
                <h2>
                  {editingId
                    ? "Edit Class Session"
                    : "Create Class Session"}
                </h2>
              </div>

              <button
                className={styles.close}
                disabled={saving}
                onClick={() => setFormOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form
              className={styles.modalBody}
              onSubmit={saveSession}
            >
              {modalError && (
                <p className={styles.error}>{modalError}</p>
              )}

              <div className={styles.formGrid}>
                <label className={styles.field}>
                  Select Batch *
                  <select
                    required
                    disabled={!!editingId}
                    value={form.batchId}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        batchId: event.target.value,
                      }))
                    }
                  >
                    <option value="">Select Batch</option>

                    {batches
                      .filter(
                        (batch) =>
                          batch.status === "RUNNING" ||
                          batch.status === "PLANNED" ||
                          batch.id === form.batchId
                      )
                      .map((batch) => (
                        <option key={batch.id} value={batch.id}>
                          {batch.batchCode} — {batch.course.name}
                        </option>
                      ))}
                  </select>
                </label>

                <label className={styles.field}>
                  Class Date *
                  <input
                    type="date"
                    required
                    value={form.sessionDate}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        sessionDate: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Start Time
                  <input
                    type="time"
                    value={form.startTime}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        startTime: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  End Time
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        endTime: event.target.value,
                      }))
                    }
                  />
                </label>

                <label
                  className={`${styles.field} ${styles.fullWidth}`}
                >
                  Class Topic *
                  <input
                    required
                    minLength={2}
                    maxLength={200}
                    value={form.topic}
                    placeholder="Example: GDS Reservation Practice"
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        topic: event.target.value,
                      }))
                    }
                  />
                </label>

                <label
                  className={`${styles.field} ${styles.fullWidth}`}
                >
                  Description
                  <textarea
                    rows={3}
                    maxLength={5000}
                    value={form.description}
                    placeholder="Class notes or description"
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                  />
                </label>

                {editingId && (
                  <label className={styles.field}>
                    Session Status
                    <select
                      value={form.status}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          status: event.target.value as SessionStatus,
                        }))
                      }
                    >
                      <option value="SCHEDULED">Scheduled</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </label>
                )}
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondary}
                  disabled={saving}
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.primary}
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Session"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* =====================================
          STUDENT ATTENDANCE ROSTER MODAL
      ===================================== */}

      {selectedSession && (
        <div className={styles.overlay}>
          <section
            className={`${styles.modal} ${styles.wideModal}`}
            role="dialog"
            aria-modal="true"
            aria-label="Student attendance roster"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>
                  STUDENT ATTENDANCE
                </p>
                <h2>{selectedSession.topic}</h2>
                <p className={styles.subtitle}>
                  {selectedSession.batch.batchCode} ·{" "}
                  {formatDate(selectedSession.sessionDate)}
                </p>
              </div>

              <button
                className={styles.close}
                disabled={saving}
                onClick={() => {
                  setSelectedSession(null);
                  setRoster(null);
                  setModalError("");
                }}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className={styles.modalBody}>
              {modalError && (
                <p className={styles.error} role="alert">
                  {modalError}
                </p>
              )}

              {rosterLoading ? (
                <p className={styles.muted}>
                  Loading student roster...
                </p>
              ) : roster ? (
                <>
                  <div className={styles.rosterToolbar}>
                    <div>
                      <strong>
                        Total: {roster.totalStudents}
                      </strong>
                      <span>
                        Marked: {roster.markedStudents}
                      </span>
                    </div>

                    <button
                      className={styles.secondary}
                      disabled={
                        saving ||
                        selectedSession.status === "CANCELLED"
                      }
                      onClick={markAllPresent}
                    >
                      Mark All Present
                    </button>
                  </div>

                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Enrollment</th>
                          <th>Attendance</th>
                          <th>Remarks</th>
                        </tr>
                      </thead>

                      <tbody>
                        {roster.students.length === 0 ? (
                          <tr>
                            <td
                              colSpan={4}
                              className={styles.empty}
                            >
                              No enrolled students in this batch.
                            </td>
                          </tr>
                        ) : (
                          roster.students.map((row) => {
                            const current = marks[row.enrollmentId] || {
                              status: "",
                              remarks: "",
                            };

                            const disabled =
                              saving ||
                              !row.canMark ||
                              selectedSession.status === "CANCELLED";

                            return (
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
                                  <span className={styles.badge}>
                                    {friendly(row.enrollmentStatus)}
                                  </span>
                                  {!row.canMark && (
                                    <small className={styles.subline}>
                                      Activate enrollment first
                                    </small>
                                  )}
                                </td>

                                <td>
                                  <select
                                    className={styles.inlineSelect}
                                    disabled={disabled}
                                    value={current.status}
                                    onChange={(event) =>
                                      updateMark(
                                        row.enrollmentId,
                                        "status",
                                        event.target.value
                                      )
                                    }
                                  >
                                    <option value="">Not Marked</option>
                                    {attendanceOptions.map((status) => (
                                      <option key={status} value={status}>
                                        {friendly(status)}
                                      </option>
                                    ))}
                                  </select>
                                </td>

                                <td>
                                  <input
                                    className={styles.inlineInput}
                                    disabled={disabled}
                                    maxLength={2000}
                                    placeholder="Optional remarks"
                                    value={current.remarks}
                                    onChange={(event) =>
                                      updateMark(
                                        row.enrollmentId,
                                        "remarks",
                                        event.target.value
                                      )
                                    }
                                  />
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  <p className={styles.notice}>
                    Only ACTIVE enrollments can receive new
                    attendance records. Existing attendance
                    records can be corrected later.
                  </p>

                  <div className={styles.formActions}>
                    <button
                      className={styles.secondary}
                      disabled={saving}
                      onClick={() => setSelectedSession(null)}
                    >
                      Close
                    </button>

                    <button
                      className={styles.primary}
                      disabled={
                        saving ||
                        roster.students.length === 0 ||
                        selectedSession.status === "CANCELLED"
                      }
                      onClick={() => void saveAttendance()}
                    >
                      {saving
                        ? "Saving Attendance..."
                        : "Save Attendance"}
                    </button>
                  </div>
                </>
              ) : (
                <p className={styles.muted}>
                  Unable to load roster.
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

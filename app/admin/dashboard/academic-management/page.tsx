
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
  readApiError as getError,
} from "../../lib/admin-auth";

import styles from "./academic-management.module.css";

type AssessmentType =
  | "QUIZ"
  | "ASSIGNMENT"
  | "CLASS_TEST"
  | "PRACTICAL"
  | "MIDTERM"
  | "FINAL"
  | "OTHER";

type AssessmentStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "CLOSED";

type ResultStatus =
  | "GRADED"
  | "ABSENT"
  | "EXCUSED";

type Tab = "assessments" | "reports";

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

type Assessment = {
  id: string;
  title: string;
  type: AssessmentType;
  description: string | null;
  assessmentDate: string | null;
  maxMarks: number;
  passMarks: number;
  status: AssessmentStatus;
  batch: Batch;
  createdAt: string;
};

type AssessmentResult = {
  id: string;
  status: ResultStatus;
  marksObtained: number | null;
  maxMarks: number;
  passMarks: number;
  percentage: number | null;
  passed: boolean | null;
  feedback: string | null;
};

type FinalResultStatus =
  | "NOT_EVALUATED"
  | "PASSED"
  | "FAILED";

type FinalResultAttempt = {
  id: string;
  attemptNumber: number;
  assessmentId: string;
  assessmentTitle: string;
  maxMarks: number;
  passMarks: number;
  marksObtained: number;
  percentage: number;
  status: "PASSED" | "FAILED";
  examDate: string | null;
  feedback: string | null;
  finalizedById: string | null;
  finalizedAt: string;
};

type FinalResultHistory = {
  enrollmentId: string;
  enrollmentStatus: string;
  completedOn: string | null;
  student: Student;

  course: {
    id: string;
    name: string;
    code: string;
  };

  batch: {
    id: string;
    batchCode: string;
  };

  finalResultStatus: FinalResultStatus;
  totalAttempts: number;
  currentResult: FinalResultAttempt | null;
  history: FinalResultAttempt[];
};

type RosterStudent = {
  enrollmentId: string;
  enrollmentStatus: string;
  student: Student & {
    phone: string | null;
  };
  canGrade: boolean;
  result: AssessmentResult | null;
};

type AssessmentRoster = {
  assessment: Assessment;
  students: RosterStudent[];
  totalStudents: number;
  recordedStudents: number;
};

type ResultEntry = {
  status: ResultStatus | "";
  marksObtained: string;
  feedback: string;
};

type AssessmentForm = {
  batchId: string;
  title: string;
  type: AssessmentType;
  description: string;
  assessmentDate: string;
  maxMarks: string;
  passMarks: string;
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

type ReportStudent = {
  enrollmentId: string;
  studentId: string;
  fullName: string;
  enrollmentStatus: string;
  graded: number;
  absent: number;
  excused: number;
  passed: number;
  failed: number;
  totalMarks: number;
  totalMaxMarks: number;
  percentage: number | null;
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
  totalAssessments: number;
  publishedAssessments: number;
  totalStudents: number;
  students: ReportStudent[];
};

type StudentReport = {
  student: Student;
  summary: {
    graded: number;
    absent: number;
    excused: number;
    passed: number;
    failed: number;
    totalMarks: number;
    totalMaxMarks: number;
    percentage: number | null;
  };
  history: Array<{
    id: string;
    status: ResultStatus;
    marksObtained: number | null;
    maxMarks: number;
    passMarks: number;
    percentage: number | null;
    passed: boolean | null;
    feedback: string | null;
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
      type: AssessmentType;
      assessmentDate: string | null;
      status: AssessmentStatus;
    };
  }>;
};

const ASSESSMENT_TYPES: AssessmentType[] = [
  "QUIZ",
  "ASSIGNMENT",
  "CLASS_TEST",
  "PRACTICAL",
  "MIDTERM",
  "FINAL",
  "OTHER",
];

const EMPTY_FORM: AssessmentForm = {
  batchId: "",
  title: "",
  type: "QUIZ",
  description: "",
  assessmentDate: "",
  maxMarks: "100",
  passMarks: "40",
};

function calculateFinalPassMarks(
  maxMarks: number
): number {
  if (!Number.isFinite(maxMarks) || maxMarks <= 0) {
    return 0;
  }

  const maxMarksInCents = Math.round(maxMarks * 100);

  return (
    Math.ceil((maxMarksInCents * 40) / 100) / 100
  );
}

// =====================================
// FORMAT HELPERS
// =====================================

function friendly(value: string) {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(
    value.length === 10
      ? `${value}T00:00:00+06:00`
      : value
  );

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
  if (value === null || value === undefined) {
    return "N/A";
  }

  return `${Number(value).toFixed(2).replace(/\.?0+$/, "")}%`;
}

function formatMarks(
  obtained: number | null,
  maximum: number
) {
  return obtained === null
    ? `— / ${maximum}`
    : `${obtained} / ${maximum}`;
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
    throw new Error(await getError(response));
  }

  return (await response.json()) as T;
}

function initialResults(roster: AssessmentRoster) {
  const entries: Record<string, ResultEntry> = {};

  for (const row of roster.students) {
    entries[row.enrollmentId] = {
      status: row.result?.status || "",
      marksObtained:
        row.result?.marksObtained === null ||
        row.result?.marksObtained === undefined
          ? ""
          : String(row.result.marksObtained),
      feedback: row.result?.feedback || "",
    };
  }

  return entries;
}

// =====================================
// ACADEMIC MANAGEMENT PAGE
// =====================================

export default function AcademicManagementPage() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [accessError, setAccessError] = useState("");

  const [tab, setTab] = useState<Tab>("assessments");

  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");

  const [assessments, setAssessments] = useState<Assessment[]>([]);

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
  const [form, setForm] = useState<AssessmentForm>({
    ...EMPTY_FORM,
  });
  const [modalError, setModalError] = useState("");

  const [selectedAssessment, setSelectedAssessment] =
    useState<Assessment | null>(null);

  const [roster, setRoster] =
    useState<AssessmentRoster | null>(null);

  const [rosterLoading, setRosterLoading] = useState(false);

  const [resultEntries, setResultEntries] = useState<
    Record<string, ResultEntry>
  >({});

  const [batchReport, setBatchReport] =
    useState<BatchReport | null>(null);

  const [studentReport, setStudentReport] =
    useState<StudentReport | null>(null);

  const [reportStudentId, setReportStudentId] = useState("");
  const [reportLoading, setReportLoading] = useState(false);

  const [finalResultHistory, setFinalResultHistory] =
  useState<FinalResultHistory | null>(null);

const [finalResultLoading, setFinalResultLoading] =
  useState(false);

const [finalResultError, setFinalResultError] =
  useState("");

const [finalResultOpen, setFinalResultOpen] =
  useState(false);

  // =====================================
  // AUTHENTICATION
  // =====================================

  useEffect(() => {
    let active = true;

    async function verify() {
      try {
        const session = await api<{
          role?: string;
          user?: {
            role?: string;
          };
        }>("/auth/session");

        const role =
          session.user?.role ?? session.role;

        if (
          role !== "SUPER_ADMIN" &&
          role !== "ADMIN"
        ) {
          throw new Error(
            "You do not have permission to access Academic Management."
          );
        }

        if (active) {
          setAuthorized(true);
        }
      } catch (caught) {
        if (active) {
          setAccessError(
            caught instanceof Error
              ? caught.message
              : "Access verification failed."
          );
        }
      } finally {
        if (active) {
          setChecking(false);
        }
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
              : "Unable to load courses, batches and students."
          );
        }
      }
    }

    void loadOptions();

    return () => {
      active = false;
    };
  }, [authorized]);

  const filteredBatches = courseId
    ? batches.filter(
        (batch) => batch.course.id === courseId
      )
    : batches;

  // =====================================
  // LOAD ASSESSMENTS
  // =====================================

  const loadAssessments = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "10",
    });

    if (courseId) {
      params.set("courseId", courseId);
    }

    if (batchId) {
      params.set("batchId", batchId);
    }

    return api<Paginated<Assessment>>(
      `/academic/assessments?${params.toString()}`
    );
  }, [page, courseId, batchId]);

  useEffect(() => {
    if (!authorized) return;

    let active = true;

    async function load() {
      setLoading(true);

      try {
        const data = await loadAssessments();

        if (!active) return;

        setAssessments(data.data);
        setPagination(data.pagination);
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load assessments."
          );
        }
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
  }, [authorized, loadAssessments, refreshKey]);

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
  // CREATE / EDIT ASSESSMENT
  // =====================================

  function newAssessment() {
    setEditingId(null);
    setModalError("");

    setForm({
      ...EMPTY_FORM,
      batchId,
    });

    setFormOpen(true);
  }

  function editAssessment(assessment: Assessment) {
    if (assessment.status !== "DRAFT") {
      setError(
        "Only DRAFT assessments can be edited."
      );
      return;
    }

    setEditingId(assessment.id);
    setModalError("");

    setForm({
      batchId: assessment.batch.id,
      title: assessment.title,
      type: assessment.type,
      description: assessment.description || "",
      assessmentDate: assessment.assessmentDate || "",
      maxMarks: String(assessment.maxMarks),
      passMarks: String(assessment.passMarks),
    });

    setFormOpen(true);
  }

  async function saveAssessment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving) return;

    setModalError("");

    const maximum = Number(form.maxMarks);

const passing =
  form.type === "FINAL"
    ? calculateFinalPassMarks(maximum)
    : Number(form.passMarks);

    if (!form.batchId) {
      setModalError("Please select a batch.");
      return;
    }

    if (!form.title.trim()) {
      setModalError("Assessment title is required.");
      return;
    }

    if (
      !Number.isFinite(maximum) ||
      maximum <= 0 ||
      !Number.isFinite(passing) ||
      passing < 0 ||
      passing > maximum
    ) {
      setModalError(
        "Pass marks must be between 0 and maximum marks."
      );
      return;
    }

    setSaving(true);

    try {
      const payload = {
        title: form.title.trim(),
        type: form.type,
        description: form.description.trim() || null,
        assessmentDate: form.assessmentDate || null,
        maxMarks: maximum,
        passMarks: passing,
      };

      if (editingId) {
        await api(
          `/academic/assessments/${editingId}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
      } else {
        await api("/academic/assessments", {
          method: "POST",
          body: JSON.stringify({
            batchId: form.batchId,
            title: payload.title,
            type: payload.type,
            maxMarks: payload.maxMarks,
            passMarks: payload.passMarks,
            ...(form.description.trim()
              ? { description: form.description.trim() }
              : {}),
            ...(form.assessmentDate
              ? { assessmentDate: form.assessmentDate }
              : {}),
          }),
        });
      }

      setFormOpen(false);
      setSuccess(
        editingId
          ? "Assessment updated successfully."
          : "Assessment created successfully."
      );
      setError("");
      refresh();
    } catch (caught) {
      setModalError(
        caught instanceof Error
          ? caught.message
          : "Unable to save assessment."
      );
    } finally {
      setSaving(false);
    }
  }

  // =====================================
  // PUBLISH / CLOSE ASSESSMENT
  // =====================================

  async function changeAssessmentStatus(
    assessment: Assessment,
    nextStatus: AssessmentStatus
  ) {
    if (saving) return;

    const message =
  nextStatus === "PUBLISHED"
    ? `Publish "${assessment.title}"? Student profiles will be able to see the recorded results.`
    : assessment.type === "FINAL"
      ? `Close "${assessment.title}"? Final results (PASSED or FAILED) will be generated automatically for graded students using the fixed 40% passing rule. Marks and finalized results cannot be edited afterward.`
      : `Close "${assessment.title}"? You will no longer be able to edit marks or assessment details.`;

    if (!window.confirm(message)) {
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await api(
        `/academic/assessments/${assessment.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: nextStatus,
          }),
        }
      );

      setSuccess(
        nextStatus === "PUBLISHED"
          ? "Assessment published successfully."
          : "Assessment closed successfully."
      );

      setBatchReport(null);
      setStudentReport(null);
      refresh();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Unable to update assessment status."
      );
    } finally {
      setSaving(false);
    }
  }

  // =====================================
  // LOAD ASSESSMENT ROSTER
  // =====================================

  async function openRoster(assessment: Assessment) {
    setSelectedAssessment(assessment);
    setRoster(null);
    setResultEntries({});
    setRosterLoading(true);
    setModalError("");

    try {
      const data = await api<AssessmentRoster>(
        `/academic/assessments/${assessment.id}/roster`
      );

      setRoster(data);
      setResultEntries(initialResults(data));
    } catch (caught) {
      setModalError(
        caught instanceof Error
          ? caught.message
          : "Unable to load assessment roster."
      );
    } finally {
      setRosterLoading(false);
    }
  }

  function updateResult(
    enrollmentId: string,
    field: keyof ResultEntry,
    value: string
  ) {
    setResultEntries((current) => {
      const old = current[enrollmentId] || {
        status: "",
        marksObtained: "",
        feedback: "",
      };

      const next: ResultEntry = {
        ...old,
        [field]: value,
      };

      if (
        field === "status" &&
        value !== "GRADED"
      ) {
        next.marksObtained = "";
      }

      return {
        ...current,
        [enrollmentId]: next,
      };
    });
  }

  // =====================================
  // SAVE / UPDATE MARKS
  // =====================================

  async function saveResults() {
    if (!roster || !selectedAssessment || saving) {
      return;
    }

    setModalError("");

    const changed = roster.students
      .filter((row) => row.canGrade)
      .filter((row) => {
        const entry = resultEntries[row.enrollmentId];

        if (!entry?.status) return false;

        const oldStatus = row.result?.status || "";
        const oldMarks =
          row.result?.marksObtained === null ||
          row.result?.marksObtained === undefined
            ? ""
            : String(row.result.marksObtained);

        return (
          entry.status !== oldStatus ||
          (entry.status === "GRADED" &&
            Number(entry.marksObtained) !==
              Number(oldMarks)) ||
          entry.feedback.trim() !==
            (row.result?.feedback || "").trim()
        );
      });

    if (changed.length === 0) {
      setModalError(
        "No marks changes found. Select a result status first."
      );
      return;
    }

    if (changed.length > 300) {
      setModalError(
        "Maximum 300 student results per request."
      );
      return;
    }

    for (const row of changed) {
      const entry = resultEntries[row.enrollmentId];

      if (entry.status === "GRADED") {
        const marks = Number(entry.marksObtained);

        if (
          entry.marksObtained.trim() === "" ||
          !Number.isFinite(marks) ||
          marks < 0 ||
          marks > Number(selectedAssessment.maxMarks)
        ) {
          setModalError(
            `Enter valid marks for ${row.student.fullName} (0–${selectedAssessment.maxMarks}).`
          );
          return;
        }
      }
    }

    const results = changed.map((row) => {
      const entry = resultEntries[row.enrollmentId];

      return {
        enrollmentId: row.enrollmentId,
        status: entry.status,
        ...(entry.status === "GRADED"
          ? {
              marksObtained: Number(
                entry.marksObtained
              ),
            }
          : {}),
        feedback: entry.feedback.trim(),
      };
    });

    setSaving(true);

    try {
      const response = await api<{
        message: string;
        roster: AssessmentRoster;
      }>(
        `/academic/assessments/${selectedAssessment.id}/results`,
        {
          method: "POST",
          body: JSON.stringify({ results }),
        }
      );

      setRoster(response.roster);
      setResultEntries(initialResults(response.roster));

      setModalError("");
      setSuccess("Student results saved successfully.");
      setBatchReport(null);
      setStudentReport(null);
    } catch (caught) {
      setModalError(
        caught instanceof Error
          ? caught.message
          : "Unable to save student results."
      );
    } finally {
      setSaving(false);
    }
  }

  // =====================================
  // BATCH ACADEMIC REPORT
  // =====================================

  async function loadBatchReport() {
    if (!batchId) {
      setError("Please select a batch first.");
      return;
    }

    setReportLoading(true);
    setError("");
    setStudentReport(null);

    try {
      const result = await api<BatchReport>(
        `/academic/batches/${batchId}/report`
      );

      setBatchReport(result);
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
  // STUDENT ACADEMIC REPORT
  // =====================================

  async function loadStudentReport(studentId: string) {
    if (!studentId) return;

    setReportLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (courseId) {
        params.set("courseId", courseId);
      }

      if (batchId) {
        params.set("batchId", batchId);
      }

      const query = params.toString();

      const result = await api<StudentReport>(
        `/academic/students/${studentId}/report${
          query ? `?${query}` : ""
        }`
      );

      setStudentReport(result);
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
// LOAD FINAL RESULT HISTORY
// =====================================

async function openFinalResult(enrollmentId: string) {
  if (finalResultLoading) return;

  setFinalResultOpen(true);
  setFinalResultHistory(null);
  setFinalResultError("");
  setFinalResultLoading(true);

  try {
    const result = await api<FinalResultHistory>(
      `/academic/enrollments/${enrollmentId}/final-results`
    );

    setFinalResultHistory(result);
  } catch (caught) {
    setFinalResultError(
      caught instanceof Error
        ? caught.message
        : "Unable to load final result history."
    );
  } finally {
    setFinalResultLoading(false);
  }
}

  // =====================================
  // ACCESS VERIFICATION STATES
  // =====================================

  if (checking) {
    return (
      <main className={styles.accessScreen}>
        Checking Academic Management access...
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className={styles.accessScreen}>
        <section className={styles.panel}>
          <h2>Access Restricted</h2>
          <p>{accessError}</p>

          <button
            className={styles.btnPrimary}
            onClick={() =>
              router.push("/admin/dashboard")
            }
          >
            Back to Dashboard
          </button>
        </section>
      </main>
    );
  }

  // =====================================
  // MAIN PAGE
  // =====================================

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        {/* PAGE HEADER */}

        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>
              SKYHUB ACADEMY MANAGEMENT SYSTEM
            </p>

            <h1>Academic Management</h1>

            <p className={styles.subtitle}>
              Manage assessments, student marks,
              academic results and performance reports.
            </p>
          </div>

          <div className={styles.headerActions}>
            <button
              className={styles.btnSecondary}
              onClick={() =>
                router.push(
                  "/admin/dashboard/course-management"
                )
              }
            >
              Courses & Batches
            </button>

            <button
              className={styles.btnSecondary}
              onClick={() =>
                router.push("/admin/dashboard")
              }
            >
              ← Dashboard
            </button>
          </div>
        </header>

        {/* COURSE / BATCH FILTER */}

        <section className={styles.filters}>
          <label className={styles.field}>
            Select Course

            <select
              value={courseId}
              onChange={(event) =>
                changeCourse(event.target.value)
              }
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
              onChange={(event) =>
                changeBatch(event.target.value)
              }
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

        {/* MAIN CONTENT */}

        <section className={styles.panel}>
          <div className={styles.tabs}>
            <button
              className={
                tab === "assessments"
                  ? styles.activeTab
                  : ""
              }
              onClick={() => setTab("assessments")}
            >
              Assessments & Marks
            </button>

            <button
              className={
                tab === "reports"
                  ? styles.activeTab
                  : ""
              }
              onClick={() => setTab("reports")}
            >
              Academic Reports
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

          {/* ASSESSMENTS TAB */}

          {tab === "assessments" && (
            <>
              <div className={styles.sectionHeader}>
                <div>
                  <h2>Assessments</h2>
                  <p className={styles.subtitle}>
                    Create exams, manage marks and publish results.
                  </p>
                </div>

                <div className={styles.headerActions}>
                  <button
                    className={styles.btnSecondary}
                    onClick={refresh}
                    disabled={loading}
                  >
                    Refresh
                  </button>

                  <button
                    className={styles.btnPrimary}
                    onClick={newAssessment}
                  >
                    + Create Assessment
                  </button>
                </div>
              </div>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Assessment</th>
                      <th>Course / Batch</th>
                      <th>Date</th>
                      <th>Marks</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {assessments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className={styles.empty}
                        >
                          {loading
                            ? "Loading assessments..."
                            : "No assessments found."}
                        </td>
                      </tr>
                    ) : (
                      assessments.map((assessment) => (
                        <tr key={assessment.id}>
                          <td>
                            <strong>{assessment.title}</strong>

                            <small className={styles.subline}>
                              {friendly(assessment.type)}
                            </small>
                          </td>

                          <td>
                            <strong>
                              {assessment.batch.batchCode}
                            </strong>

                            <small className={styles.subline}>
                              {assessment.batch.course.name}
                            </small>
                          </td>

                          <td>
                            {formatDate(
                              assessment.assessmentDate
                            )}
                          </td>

                          <td>
                            <strong>
                              {assessment.maxMarks}
                            </strong>

                            <small className={styles.subline}>
                              Pass: {assessment.passMarks}
                            </small>
                          </td>

                          <td>
                            <span
                              className={`${styles.badge} ${
                                assessment.status === "DRAFT"
                                  ? styles.draft
                                  : assessment.status === "PUBLISHED"
                                    ? styles.published
                                    : styles.closed
                              }`}
                            >
                              {friendly(assessment.status)}
                            </span>
                          </td>

                          <td>
                            <div className={styles.actionButtons}>
                              <button
                                className={styles.smallBtn}
                                onClick={() =>
                                  void openRoster(assessment)
                                }
                              >
                                Marks
                              </button>

                              {assessment.status === "DRAFT" && (
                                <>
                                  <button
                                    className={styles.smallBtn}
                                    onClick={() =>
                                      editAssessment(assessment)
                                    }
                                  >
                                    Edit
                                  </button>

                                  <button
                                    className={styles.smallBtn}
                                    disabled={saving}
                                    onClick={() =>
                                      void changeAssessmentStatus(
                                        assessment,
                                        "PUBLISHED"
                                      )
                                    }
                                  >
                                    Publish
                                  </button>
                                </>
                              )}

                              {assessment.status ===
                                "PUBLISHED" && (
                                <button
                                  className={styles.dangerBtn}
                                  disabled={saving}
                                  onClick={() =>
                                    void changeAssessmentStatus(
                                      assessment,
                                      "CLOSED"
                                    )
                                  }
                                >
                                  Close
                                </button>
                              )}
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
                  {pagination.total} Assessment(s) · Page{" "}
                  {page} of{" "}
                  {Math.max(1, pagination.totalPages)}
                </span>

                <div className={styles.actionButtons}>
                  <button
                    disabled={loading || page <= 1}
                    onClick={() =>
                      setPage((value) => value - 1)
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
                      setPage((value) => value + 1)
                    }
                  >
                    Next
                  </button>
                </div>
              </div>

              <p className={styles.notice}>
                <strong>Assessment Workflow:</strong>{" "}
                DRAFT → PUBLISHED → CLOSED. Marks can be
                entered during Draft and Published stages.
                Closing an assessment locks further edits.
              </p>
            </>
          )}

          {/* ACADEMIC REPORTS TAB */}

          {tab === "reports" && (
            <>
              <div className={styles.sectionHeader}>
                <div>
                  <h2>Academic Reports</h2>
                  <p className={styles.subtitle}>
                    View batch performance and individual
                    student academic results.
                  </p>
                </div>
              </div>

              {/* BATCH REPORT */}

              <div className={styles.reportSection}>
                <h3>Batch Academic Report</h3>

                <div className={styles.reportActions}>
                  <button
                    className={styles.btnPrimary}
                    disabled={!batchId || reportLoading}
                    onClick={() =>
                      void loadBatchReport()
                    }
                  >
                    {reportLoading
                      ? "Loading..."
                      : "Generate Batch Report"}
                  </button>

                  {!batchId && (
                    <span className={styles.muted}>
                      Select a batch above to generate
                      its academic report.
                    </span>
                  )}
                </div>

                {batchReport && (
                  <>
                    <h3>
                      {batchReport.batch.course.name} —{" "}
                      {batchReport.batch.batchCode}
                    </h3>

                    <div className={styles.stats}>
                      <div className={styles.statCard}>
                        <span>Total Assessments</span>
                        <strong>
                          {batchReport.totalAssessments}
                        </strong>
                      </div>

                      <div className={styles.statCard}>
                        <span>Published / Closed</span>
                        <strong>
                          {batchReport.publishedAssessments}
                        </strong>
                      </div>

                      <div className={styles.statCard}>
                        <span>Students</span>
                        <strong>
                          {batchReport.totalStudents}
                        </strong>
                      </div>
                    </div>

                    <div className={styles.tableWrap}>
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th>Student</th>
                            <th>Marks</th>
                            <th>Percentage</th>
                            <th>Passed</th>
                            <th>Failed</th>
                            <th>Absent</th>
                            <th>Final Result</th>
                          </tr>
                        </thead>

                        <tbody>
                          {batchReport.students.length === 0 ? (
                            <tr>
                              <td
                                colSpan={7}
                                className={styles.empty}
                              >
                                No students in this batch.
                              </td>
                            </tr>
                          ) : (
                            batchReport.students.map(
                              (student) => (
                                <tr key={student.enrollmentId}>
                                  <td>
                                    <strong>
                                      {student.fullName}
                                    </strong>
                                    <small className={styles.subline}>
                                      {student.studentId}
                                    </small>
                                  </td>

                                  <td>
                                    {student.totalMarks} /{" "}
                                    {student.totalMaxMarks}
                                  </td>

                                  <td>
                                    <strong>
                                      {formatPercentage(
                                        student.percentage
                                      )}
                                    </strong>
                                  </td>

                                  <td>{student.passed}</td>
                                  <td>{student.failed}</td>
                                  <td>{student.absent}</td>
                                  <td>
  <button
    type="button"
    className={styles.smallBtn}
    disabled={finalResultLoading}
    onClick={() =>
      void openFinalResult(student.enrollmentId)
    }
  >
    Final Result
  </button>
</td>
                                </tr>
                              )
                            )
                          )}
                        </tbody>
                      </table>
                    </div>

                    <p className={styles.notice}>
                      Admin Batch Report includes recorded
                      Draft results. Students can only see
                      Published or Closed assessment results.
                    </p>
                  </>
                )}
              </div>

              {/* STUDENT REPORT */}

              <div className={styles.reportSection}>
                <h3>Individual Student Performance</h3>

                <div className={styles.reportActions}>
                  <label className={styles.field}>
                    Select Student

                    <select
                      value={reportStudentId}
                      onChange={(event) => {
                        setReportStudentId(event.target.value);
                        setStudentReport(null);
                      }}
                    >
                      <option value="">
                        Choose Student
                      </option>

                      {students.map((student) => (
                        <option
                          key={student.id}
                          value={student.id}
                        >
                          {student.fullName} —{" "}
                          {student.studentId}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    className={styles.btnPrimary}
                    disabled={
                      !reportStudentId || reportLoading
                    }
                    onClick={() =>
                      void loadStudentReport(reportStudentId)
                    }
                  >
                    View Student Report
                  </button>
                </div>

                {studentReport && (
                  <>
                    <h3>
                      {studentReport.student.fullName}
                    </h3>

                    <div className={styles.stats}>
                      <div className={styles.statCard}>
                        <span>Overall Percentage</span>
                        <strong>
                          {formatPercentage(
                            studentReport.summary.percentage
                          )}
                        </strong>
                      </div>

                      <div className={styles.statCard}>
                        <span>Graded</span>
                        <strong>
                          {studentReport.summary.graded}
                        </strong>
                      </div>

                      <div className={styles.statCard}>
                        <span>Passed</span>
                        <strong>
                          {studentReport.summary.passed}
                        </strong>
                      </div>

                      <div className={styles.statCard}>
                        <span>Failed</span>
                        <strong>
                          {studentReport.summary.failed}
                        </strong>
                      </div>
                    </div>

                    <div className={styles.tableWrap}>
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Assessment</th>
                            <th>Course / Batch</th>
                            <th>Marks</th>
                            <th>Result</th>
                            <th>Feedback</th>
                          </tr>
                        </thead>

                        <tbody>
                          {studentReport.history.length === 0 ? (
                            <tr>
                              <td
                                colSpan={6}
                                className={styles.empty}
                              >
                                No published academic
                                results found.
                              </td>
                            </tr>
                          ) : (
                            studentReport.history.map(
                              (entry) => (
                                <tr key={entry.id}>
                                  <td>
                                    {formatDate(
                                      entry.assessment
                                        .assessmentDate
                                    )}
                                  </td>

                                  <td>
                                    <strong>
                                      {entry.assessment.title}
                                    </strong>
                                    <small className={styles.subline}>
                                      {friendly(
                                        entry.assessment.type
                                      )}
                                    </small>
                                  </td>

                                  <td>
                                    {entry.course.name}
                                    <small className={styles.subline}>
                                      {entry.batch.batchCode}
                                    </small>
                                  </td>

                                  <td>
                                    {formatMarks(
                                      entry.marksObtained,
                                      entry.maxMarks
                                    )}
                                  </td>

                                  <td>
                                    {entry.status === "GRADED"
                                      ? entry.passed
                                        ? "PASS"
                                        : "FAIL"
                                      : entry.status}
                                  </td>

                                  <td>
                                    {entry.feedback || "—"}
                                  </td>
                                </tr>
                              )
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {/* =====================================
          ASSESSMENT CREATE / EDIT MODAL
      ===================================== */}

      {formOpen && (
        <div className={styles.modalBackdrop}>
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label="Academic assessment form"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>
                  ACADEMIC ASSESSMENT
                </p>

                <h2>
                  {editingId
                    ? "Edit Assessment"
                    : "Create Assessment"}
                </h2>
              </div>

              <button
                className={styles.closeButton}
                disabled={saving}
                onClick={() => setFormOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form
              className={styles.modalContent}
              onSubmit={saveAssessment}
            >
              {modalError && (
                <p className={styles.error}>
                  {modalError}
                </p>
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
                    <option value="">
                      Choose Batch
                    </option>

                    {batches
                      .filter(
                        (batch) =>
                          batch.status !== "CANCELLED" ||
                          batch.id === form.batchId
                      )
                      .map((batch) => (
                        <option
                          key={batch.id}
                          value={batch.id}
                        >
                          {batch.batchCode} —{" "}
                          {batch.course.name}
                        </option>
                      ))}
                  </select>
                </label>

                <label className={styles.field}>
                  Assessment Type *

                  <select
                    required
                    value={form.type}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        type:
                          event.target.value as AssessmentType,
                      }))
                    }
                  >
                    {ASSESSMENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {friendly(type)}
                      </option>
                    ))}
                  </select>
                </label>

                <label
                  className={`${styles.field} ${styles.full}`}
                >
                  Assessment Title *

                  <input
                    required
                    minLength={2}
                    maxLength={200}
                    value={form.title}
                    placeholder="Example: GDS Practical Test 01"
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        title: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Assessment Date

                  <input
                    type="date"
                    value={form.assessmentDate}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        assessmentDate: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Maximum Marks *

                  <input
                    type="number"
                    required
                    min="0.01"
                    max="99999999.99"
                    step="0.01"
                    value={form.maxMarks}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        maxMarks: event.target.value,
                      }))
                    }
                  />
                </label>

               <label className={styles.field}>
  {form.type === "FINAL"
    ? "Pass Marks (Automatic 40%)"
    : "Pass Marks *"}

  <input
    type="number"
    required
    min="0"
    max="99999999.99"
    step="0.01"
    readOnly={form.type === "FINAL"}
    value={
      form.type === "FINAL"
        ? calculateFinalPassMarks(Number(form.maxMarks))
        : form.passMarks
    }
    onChange={(event) =>
      setForm((current) => ({
        ...current,
        passMarks: event.target.value,
      }))
    }
  />

  {form.type === "FINAL" && (
    <small className={styles.subline}>
      Final examination pass marks are fixed at 40%.
    </small>
  )}
</label>

                <label
                  className={`${styles.field} ${styles.full}`}
                >
                  Description

                  <textarea
                    rows={3}
                    maxLength={5000}
                    value={form.description}
                    placeholder="Assessment instructions or notes"
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                  />
                </label>
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.btnSecondary}
                  disabled={saving}
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.btnPrimary}
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Assessment"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* =====================================
          ASSESSMENT STUDENT MARKS MODAL
      ===================================== */}

      {selectedAssessment && (
        <div className={styles.modalBackdrop}>
          <section
            className={`${styles.modal} ${styles.modalWide}`}
            role="dialog"
            aria-modal="true"
            aria-label="Student assessment marks"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>
                  STUDENT MARKS ENTRY
                </p>

                <h2>
                  {selectedAssessment.title}
                </h2>

                <p className={styles.subtitle}>
                  {selectedAssessment.batch.batchCode}
                  {" · "}Maximum Marks:{" "}
                  {selectedAssessment.maxMarks}
                  {" · "}Pass Marks:{" "}
                  {selectedAssessment.passMarks}
                </p>
              </div>

              <button
                className={styles.closeButton}
                disabled={saving}
                aria-label="Close"
                onClick={() => {
                  setSelectedAssessment(null);
                  setRoster(null);
                  setModalError("");
                }}
              >
                ×
              </button>
            </div>

            <div className={styles.modalContent}>
              {modalError && (
                <p
                  className={styles.error}
                  role="alert"
                >
                  {modalError}
                </p>
              )}

              {rosterLoading ? (
                <p className={styles.muted}>
                  Loading student roster...
                </p>
              ) : roster ? (
                <>
                  <div className={styles.rosterTop}>
                    <div>
                      <strong>
                        Students: {roster.totalStudents}
                      </strong>

                      <span>
                        Results Entered:{" "}
                        {roster.recordedStudents}
                      </span>
                    </div>

                    <span
                      className={`${styles.badge} ${
                        selectedAssessment.status === "DRAFT"
                          ? styles.draft
                          : selectedAssessment.status ===
                              "PUBLISHED"
                            ? styles.published
                            : styles.closed
                      }`}
                    >
                      {friendly(selectedAssessment.status)}
                    </span>
                  </div>

                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Enrollment</th>
                          <th>Result Status</th>
                          <th>Marks</th>
                          <th>Feedback</th>
                        </tr>
                      </thead>

                      <tbody>
                        {roster.students.length === 0 ? (
                          <tr>
                            <td
                              colSpan={5}
                              className={styles.empty}
                            >
                              No enrolled students found
                              for this batch.
                            </td>
                          </tr>
                        ) : (
                          roster.students.map((row) => {
                            const entry =
                              resultEntries[row.enrollmentId] || {
                                status: "",
                                marksObtained: "",
                                feedback: "",
                              };

                            const disabled =
                              saving ||
                              !row.canGrade ||
                              selectedAssessment.status ===
                                "CLOSED";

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
                                    {friendly(
                                      row.enrollmentStatus
                                    )}
                                  </span>

                                 {!row.canGrade &&
  selectedAssessment.status !==
    "CLOSED" && (
    <small className={styles.subline}>
      {selectedAssessment.type === "FINAL"
        ? "Not eligible for final exam marks entry"
        : "Activate enrollment first"}
    </small>
  )}
                                </td>

                                <td>
                                  <select
                                    className={styles.inlineSelect}
                                    disabled={disabled}
                                    value={entry.status}
                                    onChange={(event) =>
                                      updateResult(
                                        row.enrollmentId,
                                        "status",
                                        event.target.value
                                      )
                                    }
                                  >
                                    <option value="">
                                      Not Recorded
                                    </option>

                                    <option value="GRADED">
                                      Graded
                                    </option>

                                    <option value="ABSENT">
                                      Absent
                                    </option>

                                    <option value="EXCUSED">
                                      Excused
                                    </option>
                                  </select>
                                </td>

                                <td>
                                  <input
                                    className={styles.inlineInput}
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    max={
                                      selectedAssessment.maxMarks
                                    }
                                    placeholder="Marks"
                                    disabled={
                                      disabled ||
                                      entry.status !== "GRADED"
                                    }
                                    value={entry.marksObtained}
                                    onChange={(event) =>
                                      updateResult(
                                        row.enrollmentId,
                                        "marksObtained",
                                        event.target.value
                                      )
                                    }
                                  />

                                  {row.result?.passed !== null &&
                                    row.result?.passed !==
                                      undefined && (
                                      <small
                                        className={styles.subline}
                                      >
                                        Current:{" "}
                                        {row.result.passed
                                          ? "PASS"
                                          : "FAIL"}
                                      </small>
                                    )}
                                </td>

                                <td>
                                  <input
                                    className={styles.inlineInput}
                                    type="text"
                                    maxLength={3000}
                                    placeholder="Optional feedback"
                                    disabled={disabled}
                                    value={entry.feedback}
                                    onChange={(event) =>
                                      updateResult(
                                        row.enrollmentId,
                                        "feedback",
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
  {selectedAssessment.type === "FINAL"
    ? "ACTIVE and COMPLETED enrollments are eligible for final examinations, unless the student has already passed or has another pending final exam result. Final results are generated automatically when the assessment is CLOSED."
    : "Only ACTIVE enrollments can receive new results. Existing results can be updated until the assessment is CLOSED."}
</p>

                  <div className={styles.formActions}>
                    <button
                      className={styles.btnSecondary}
                      disabled={saving}
                      onClick={() => {
                        setSelectedAssessment(null);
                        setRoster(null);
                      }}
                    >
                      Close
                    </button>

                    <button
                      className={styles.btnPrimary}
                      disabled={
  saving ||
  selectedAssessment.status ===
    "CLOSED" ||
  !roster.students.some((row) => row.canGrade)
}
                      onClick={() =>
                        void saveResults()
                      }
                    >
                      {saving
                        ? "Saving Results..."
                        : "Save Student Results"}
                    </button>
                  </div>
                </>
              ) : (
                <p className={styles.muted}>
                  Unable to load assessment roster.
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {/* =====================================
    FINAL RESULT & RETAKE HISTORY MODAL
===================================== */}

{finalResultOpen && (
  <div className={styles.modalBackdrop}>
    <section
      className={`${styles.modal} ${styles.modalWide}`}
      role="dialog"
      aria-modal="true"
      aria-label="Final result and examination history"
    >
      <div className={styles.modalHeader}>
        <div>
          <p className={styles.eyebrow}>
            FINAL RESULT MANAGEMENT
          </p>

          <h2>Final Result & Retake History</h2>

          {finalResultHistory && (
            <p className={styles.subtitle}>
              {finalResultHistory.student.fullName}
              {" · "}
              {finalResultHistory.student.studentId}
            </p>
          )}
        </div>

        <button
          type="button"
          className={styles.closeButton}
          disabled={finalResultLoading}
          aria-label="Close final result"
          onClick={() => {
            setFinalResultOpen(false);
            setFinalResultHistory(null);
            setFinalResultError("");
          }}
        >
          ×
        </button>
      </div>

      <div className={styles.modalContent}>
        {finalResultLoading && (
          <p className={styles.muted}>
            Loading final result history...
          </p>
        )}

        {finalResultError && (
          <p className={styles.error} role="alert">
            {finalResultError}
          </p>
        )}

        {finalResultHistory && !finalResultLoading && (
          <>
            <h3>
              {finalResultHistory.course.name}
              {" — "}
              {finalResultHistory.batch.batchCode}
            </h3>

            <div className={styles.stats}>
              <div className={styles.statCard}>
                <span>Final Result</span>

                <strong
                  style={{
                    color:
                      finalResultHistory.finalResultStatus === "PASSED"
                        ? "#15803d"
                        : finalResultHistory.finalResultStatus === "FAILED"
                          ? "#dc2626"
                          : "#64748b",
                  }}
                >
                  {friendly(
                    finalResultHistory.finalResultStatus
                  )}
                </strong>
              </div>

              <div className={styles.statCard}>
                <span>Total Attempts</span>

                <strong>
                  {finalResultHistory.totalAttempts}
                </strong>
              </div>

              <div className={styles.statCard}>
                <span>Enrollment Status</span>

                <strong>
                  {friendly(
                    finalResultHistory.enrollmentStatus
                  )}
                </strong>
              </div>

              <div className={styles.statCard}>
                <span>Completion Date</span>

                <strong>
                  {formatDate(
                    finalResultHistory.completedOn
                  )}
                </strong>
              </div>
            </div>

            {finalResultHistory.currentResult && (
              <div className={styles.reportSection}>
                <h3>Current Final Result</h3>

                <div className={styles.stats}>
                  <div className={styles.statCard}>
                    <span>Obtained Marks</span>

                    <strong>
                      {formatMarks(
                        finalResultHistory.currentResult
                          .marksObtained,
                        finalResultHistory.currentResult
                          .maxMarks
                      )}
                    </strong>
                  </div>

                  <div className={styles.statCard}>
                    <span>Pass Marks</span>

                    <strong>
                      {
                        finalResultHistory.currentResult
                          .passMarks
                      }
                    </strong>
                  </div>

                  <div className={styles.statCard}>
                    <span>Percentage</span>

                    <strong>
                      {formatPercentage(
                        finalResultHistory.currentResult
                          .percentage
                      )}
                    </strong>
                  </div>

                  <div className={styles.statCard}>
                    <span>Examination Date</span>

                    <strong>
                      {formatDate(
                        finalResultHistory.currentResult
                          .examDate
                      )}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            <div className={styles.reportSection}>
              <h3>Examination History</h3>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Attempt</th>
                      <th>Examination</th>
                      <th>Exam Date</th>
                      <th>Marks</th>
                      <th>Pass Marks</th>
                      <th>Percentage</th>
                      <th>Result</th>
                      <th>Finalized On</th>
                      <th>Feedback</th>
                    </tr>
                  </thead>

                  <tbody>
                    {finalResultHistory.history.length === 0 ? (
                      <tr>
                        <td
                          colSpan={9}
                          className={styles.empty}
                        >
                          No finalized examination results found.
                        </td>
                      </tr>
                    ) : (
                      finalResultHistory.history.map(
                        (attempt) => (
                          <tr key={attempt.id}>
                            <td>
                              <strong>
                                #{attempt.attemptNumber}
                              </strong>

                              <small className={styles.subline}>
                                {attempt.attemptNumber === 1
                                  ? "First Exam"
                                  : "Retake"}
                              </small>
                            </td>

                            <td>
                              {attempt.assessmentTitle}
                            </td>

                            <td>
                              {formatDate(attempt.examDate)}
                            </td>

                            <td>
                              {formatMarks(
                                attempt.marksObtained,
                                attempt.maxMarks
                              )}
                            </td>

                            <td>{attempt.passMarks}</td>

                            <td>
                              {formatPercentage(
                                attempt.percentage
                              )}
                            </td>

                            <td>
                              <strong
                                style={{
                                  color:
                                    attempt.status === "PASSED"
                                      ? "#15803d"
                                      : "#dc2626",
                                }}
                              >
                                {attempt.status}
                              </strong>
                            </td>

                            <td>
                              {formatDate(
                                attempt.finalizedAt
                              )}
                            </td>

                            <td>
                              {attempt.feedback || "—"}
                            </td>
                          </tr>
                        )
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className={styles.notice}>
              Final results are generated automatically when a
              final examination is closed. Previous examination
              attempts are preserved permanently. Finalized
              results cannot be edited through this interface.
            </p>
          </>
        )}

        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.btnSecondary}
            disabled={finalResultLoading}
            onClick={() => {
              setFinalResultOpen(false);
              setFinalResultHistory(null);
              setFinalResultError("");
            }}
          >
            Close
          </button>
        </div>
      </div>
    </section>
  </div>
)}
    </main>
  );
}

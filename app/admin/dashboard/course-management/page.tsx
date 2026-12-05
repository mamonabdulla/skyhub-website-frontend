
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";

import {
  authenticatedFetch as authorizedRequest,
  readApiError as getError,
} from "../../lib/admin-auth";

import styles from "./course-management.module.css";

const ROOT = "/course-management";

type CourseStatus = "ACTIVE" | "INACTIVE";
type BatchStatus =
  | "PLANNED"
  | "RUNNING"
  | "COMPLETED"
  | "CANCELLED";
type EnrollmentStatus =
  | "PENDING"
  | "ACTIVE"
  | "ON_HOLD"
  | "COMPLETED"
  | "WITHDRAWN"
  | "TRANSFERRED"
  | "CANCELLED";

type Tab = "courses" | "batches" | "enrollments";

type Course = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  syllabus: string | null;
  duration: string | null;
  prerequisites: string | null;
  standardFee: string;
  status: CourseStatus;
  createdAt: string;
};

type Batch = {
  id: string;
  course: Course;
  batchCode: string;
  title: string | null;
  startDate: string | null;
  endDate: string | null;
  schedule: string | null;
  capacity: number | null;
  instructorId: string | null;
  status: BatchStatus;
  createdAt: string;
};

type Student = {
  id: string;
  studentId: string;
  fullName: string;
  phone: string;
  isActive: boolean;
};

type Enrollment = {
  id: string;
  student: Student;
  course: Course;
  batch: Batch;
  status: EnrollmentStatus;
  feeAtEnrollment: string;
  enrolledOn: string;
  completedOn: string | null;
  notes: string | null;
  createdAt: string;
};

type EnrollmentEvent = {
  id: string;
  action: string;
  details: Record<string, unknown> | null;
  createdAt: string;
};

type Paginated<T> = {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type CourseForm = {
  code: string;
  name: string;
  description: string;
  syllabus: string;
  duration: string;
  prerequisites: string;
  standardFee: string;
  status: CourseStatus;
};

type BatchForm = {
  courseId: string;
  batchCode: string;
  title: string;
  startDate: string;
  endDate: string;
  schedule: string;
  capacity: string;
  instructorId: string;
  status: BatchStatus;
};

const emptyCourse: CourseForm = {
  code: "",
  name: "",
  description: "",
  syllabus: "",
  duration: "",
  prerequisites: "",
  standardFee: "",
  status: "ACTIVE",
};

const emptyBatch: BatchForm = {
  courseId: "",
  batchCode: "",
  title: "",
  startDate: "",
  endDate: "",
  schedule: "",
  capacity: "",
  instructorId: "",
  status: "PLANNED",
};

const enrollmentStatuses: EnrollmentStatus[] = [
  "PENDING",
  "ACTIVE",
  "ON_HOLD",
  "COMPLETED",
  "WITHDRAWN",
  "TRANSFERRED",
  "CANCELLED",
];

const allowedTransitions: Record<
  EnrollmentStatus,
  EnrollmentStatus[]
> = {
  PENDING: ["ACTIVE", "ON_HOLD", "CANCELLED"],
  ACTIVE: ["ON_HOLD", "COMPLETED", "WITHDRAWN", "CANCELLED"],
  ON_HOLD: ["ACTIVE", "WITHDRAWN", "CANCELLED"],
  COMPLETED: [],
  WITHDRAWN: [],
  TRANSFERRED: [],
  CANCELLED: [],
};

function labelStatus(value: string) {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

function getBangladeshToday(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find(
    (part) => part.type === "year"
  )?.value;

  const month = parts.find(
    (part) => part.type === "month"
  )?.value;

  const day = parts.find(
    (part) => part.type === "day"
  )?.value;

  return `${year}-${month}-${day}`;
}

function formatMoney(value: string | number) {
  const number = Number(value);

  if (!Number.isFinite(number)) return String(value);

  return `৳${number.toLocaleString("en-BD", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}


async function requestJSON<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await authorizedRequest(path, options);

  if (!response.ok) {
    throw new Error(await getError(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

function toPayload(data: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      value.trim() === "" ? null : value.trim(),
    ])
  );
}

export default function CourseManagementPage() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [accessError, setAccessError] = useState("");

  const [tab, setTab] = useState<Tab>("courses");

  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [courseForm, setCourseForm] = useState<CourseForm>({
    ...emptyCourse,
  });
  const [batchForm, setBatchForm] = useState<BatchForm>({
    ...emptyBatch,
  });

  const [editingCourseId, setEditingCourseId] = useState<string | null>(
    null
  );
  const [editingBatchId, setEditingBatchId] = useState<string | null>(
    null
  );

  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showBatchForm, setShowBatchForm] = useState(false);
  const [showEnrollmentForm, setShowEnrollmentForm] = useState(false);

  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [enrollmentNotes, setEnrollmentNotes] = useState("");

  const [selectedEnrollment, setSelectedEnrollment] =
    useState<Enrollment | null>(null);

  const [statusValue, setStatusValue] =
    useState<EnrollmentStatus>("ACTIVE");
  const [statusReason, setStatusReason] = useState("");
  const [completionDate, setCompletionDate] = useState("");

  const [transferBatchId, setTransferBatchId] = useState("");
  const [transferReason, setTransferReason] = useState("");

  const [history, setHistory] = useState<EnrollmentEvent[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // =========================================
  // VERIFY SUPER ADMIN
  // =========================================

  useEffect(() => {
    let active = true;

    async function verify() {
      try {
        const session = await requestJSON<{
          role?: string;
          user?: {
            role?: string;
          };
        }>("/auth/session");

        const role = session.user?.role ?? session.role;

        
if (role !== "SUPER_ADMIN" && role !== "ADMIN") {
  throw new Error(
    "You do not have permission to access Course Management."
  );
}


        if (active) setAuthorized(true);
      } catch (err) {
        if (active) {
          setAccessError(
            err instanceof Error
              ? err.message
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

  // =========================================
  // LOAD LOOKUP DATA
  // =========================================

  const loadLookupData = useCallback(async () => {
    const [courseResult, batchResult, studentResult] =
      await Promise.all([
        requestJSON<Paginated<Course>>(
          `${ROOT}/courses?page=1&limit=100`
        ),
        requestJSON<Paginated<Batch>>(
          `${ROOT}/batches?page=1&limit=100`
        ),
        requestJSON<Paginated<Student>>(
          "/students?page=1&limit=100"
        ),
      ]);

    setCourses(courseResult.data);
    setBatches(batchResult.data);
    setStudents(studentResult.data);
  }, []);

  useEffect(() => {
    if (!authorized) return;

    let active = true;

    async function load() {
      try {
        await loadLookupData();
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load lookup data."
          );
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [authorized, loadLookupData, refreshKey]);

  // =========================================
  // LOAD ACTIVE TAB DATA
  // =========================================

  useEffect(() => {
    if (!authorized) return;

    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      const endpoint =
        tab === "courses"
          ? "courses"
          : tab === "batches"
            ? "batches"
            : "enrollments";

      try {
        const result = await requestJSON<
          Paginated<Course | Batch | Enrollment>
        >(`${ROOT}/${endpoint}?${params.toString()}`);

        if (!active) return;

        if (tab === "courses") {
          setCourses(result.data as Course[]);
        } else if (tab === "batches") {
          setBatches(result.data as Batch[]);
        } else {
          setEnrollments(result.data as Enrollment[]);
        }

        setPagination(result.pagination);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load records."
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
  }, [authorized, tab, page, search, refreshKey]);

  function refresh() {
    setRefreshKey((value) => value + 1);
  }

  function changeTab(value: Tab) {
    setTab(value);
    setPage(1);
    setSearch("");
    setError("");
    setSuccess("");
    setShowCourseForm(false);
    setShowBatchForm(false);
    setShowEnrollmentForm(false);
    setSelectedEnrollment(null);
  }

  // =========================================
  // COURSE FORM
  // =========================================

  function openCreateCourse() {
    setCourseForm({ ...emptyCourse });
    setEditingCourseId(null);
    setShowCourseForm(true);
    setSuccess("");
    setError("");
  }

  function openEditCourse(course: Course) {
    setEditingCourseId(course.id);
    setCourseForm({
      code: course.code,
      name: course.name,
      description: course.description ?? "",
      syllabus: course.syllabus ?? "",
      duration: course.duration ?? "",
      prerequisites: course.prerequisites ?? "",
      standardFee: String(course.standardFee),
      status: course.status,
    });
    setShowCourseForm(true);
    setError("");
    setSuccess("");
  }

  async function saveCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (!courseForm.name.trim()) {
        throw new Error("Course name is required.");
      }

      if (!editingCourseId && !courseForm.code.trim()) {
        throw new Error("Course code is required.");
      }

      if (
        !/^\d{1,10}(\.\d{1,2})?$/.test(
          courseForm.standardFee.trim()
        )
      ) {
        throw new Error("Enter a valid course fee.");
      }

      const payload: Record<string, string | null> = {
        name: courseForm.name.trim(),
        description: courseForm.description.trim() || null,
        syllabus: courseForm.syllabus.trim() || null,
        duration: courseForm.duration.trim() || null,
        prerequisites: courseForm.prerequisites.trim() || null,
        standardFee: courseForm.standardFee.trim(),
      };

      if (editingCourseId) {
        payload.status = courseForm.status;

        await requestJSON(
          `${ROOT}/courses/${editingCourseId}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
      } else {
        payload.code = courseForm.code.trim().toUpperCase();

        // Create DTO expects optional text fields
        // as strings, not null.
        const createPayload = {
          ...payload,
          description: courseForm.description.trim(),
          syllabus: courseForm.syllabus.trim(),
          duration: courseForm.duration.trim(),
          prerequisites: courseForm.prerequisites.trim(),
        };

        await requestJSON(`${ROOT}/courses`, {
          method: "POST",
          body: JSON.stringify(createPayload),
        });
      }

      setShowCourseForm(false);
      setEditingCourseId(null);
      setSuccess(
        editingCourseId
          ? "Course updated successfully."
          : "Course created successfully."
      );
      refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save course."
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================================
  // BATCH FORM
  // =========================================

  function openCreateBatch() {
    setBatchForm({ ...emptyBatch });
    setEditingBatchId(null);
    setShowBatchForm(true);
    setError("");
    setSuccess("");
  }

  function openEditBatch(batch: Batch) {
    setEditingBatchId(batch.id);
    setBatchForm({
      courseId: batch.course.id,
      batchCode: batch.batchCode,
      title: batch.title ?? "",
      startDate: batch.startDate ?? "",
      endDate: batch.endDate ?? "",
      schedule: batch.schedule ?? "",
      capacity:
        batch.capacity === null ? "" : String(batch.capacity),
      instructorId: batch.instructorId ?? "",
      status: batch.status,
    });
    setShowBatchForm(true);
    setError("");
    setSuccess("");
  }

  async function saveBatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (!batchForm.courseId) {
        throw new Error("Please select a course.");
      }

      if (!editingBatchId && !batchForm.batchCode.trim()) {
        throw new Error("Batch code is required.");
      }

      if (
        batchForm.startDate &&
        batchForm.endDate &&
        batchForm.endDate < batchForm.startDate
      ) {
        throw new Error("End date cannot be before start date.");
      }

      if (
        batchForm.capacity &&
        (!Number.isInteger(Number(batchForm.capacity)) ||
          Number(batchForm.capacity) < 1)
      ) {
        throw new Error("Capacity must be a positive whole number.");
      }

      const payload = {
        title: batchForm.title.trim() || null,
        startDate: batchForm.startDate || null,
        endDate: batchForm.endDate || null,
        schedule: batchForm.schedule.trim() || null,
        capacity: batchForm.capacity
          ? Number(batchForm.capacity)
          : null,
        instructorId: batchForm.instructorId.trim() || null,
      };

      if (editingBatchId) {
        await requestJSON(
          `${ROOT}/batches/${editingBatchId}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              ...payload,
              status: batchForm.status,
            }),
          }
        );
      } else {
        await requestJSON(`${ROOT}/batches`, {
          method: "POST",
          body: JSON.stringify({
            courseId: batchForm.courseId,
            batchCode: batchForm.batchCode.trim(),
            title: batchForm.title.trim() || undefined,
            startDate: batchForm.startDate || undefined,
            endDate: batchForm.endDate || undefined,
            schedule: batchForm.schedule.trim() || undefined,
            capacity: batchForm.capacity
              ? Number(batchForm.capacity)
              : undefined,
            instructorId: batchForm.instructorId.trim() || undefined,
          }),
        });
      }

      setShowBatchForm(false);
      setEditingBatchId(null);
      setSuccess(
        editingBatchId
          ? "Batch updated successfully."
          : "Batch created successfully."
      );
      refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save batch."
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================================
  // STUDENT ENROLLMENT
  // =========================================

  function openCreateEnrollment() {
    setSelectedStudentId("");
    setSelectedBatchId("");
    setEnrollmentNotes("");
    setShowEnrollmentForm(true);
    setError("");
    setSuccess("");
  }

  async function saveEnrollment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (!selectedStudentId || !selectedBatchId) {
        throw new Error("Select student and batch.");
      }

      await requestJSON(`${ROOT}/enrollments`, {
        method: "POST",
        body: JSON.stringify({
          studentId: selectedStudentId,
          batchId: selectedBatchId,
          notes: enrollmentNotes.trim() || undefined,
        }),
      });

      setShowEnrollmentForm(false);
      setSuccess("Student enrolled successfully.");
      refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Student enrollment failed."
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================================
  // ENROLLMENT DETAILS / HISTORY
  // =========================================

 async function openEnrollment(enrollment: Enrollment) {
    setSelectedEnrollment(enrollment);

    setStatusValue(
      allowedTransitions[enrollment.status][0] ||
        enrollment.status
    );

    setStatusReason("");

    setCompletionDate(
      enrollment.completedOn || getBangladeshToday()
    );

    setTransferBatchId("");
    setTransferReason("");
    setHistory([]);
    setHistoryLoading(true);
    setError("");
    setSuccess("");

    try {
      const records = await requestJSON<EnrollmentEvent[]>(
        `${ROOT}/enrollments/${enrollment.id}/history`
      );

      setHistory(records);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load enrollment history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  async function changeEnrollmentStatus() {
    if (!selectedEnrollment || saving) return;

    setError("");
    setSuccess("");

    if (
      !allowedTransitions[selectedEnrollment.status].includes(
        statusValue
      )
    ) {
      setError("Invalid enrollment status transition.");
      return;
    }

    const isCompleting = statusValue === "COMPLETED";

    if (isCompleting) {
      if (!completionDate) {
        setError("Please select the course completion date.");
        return;
      }

      if (completionDate < selectedEnrollment.enrolledOn) {
        setError(
          "Completion date cannot precede enrollment date."
        );
        return;
      }

      if (completionDate > getBangladeshToday()) {
        setError(
          "Completion date cannot be in the future."
        );
        return;
      }
    }

    const confirmationMessage = isCompleting
      ? `Complete this course on ${formatDate(
          completionDate
        )}? This status cannot be reversed using the current system.`
      : `Change enrollment status to ${labelStatus(
          statusValue
        )}?`;

    if (!window.confirm(confirmationMessage)) {
      return;
    }

    setSaving(true);

    try {
      await requestJSON(
        `${ROOT}/enrollments/${selectedEnrollment.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: statusValue,
            reason: statusReason.trim() || undefined,

            ...(isCompleting
              ? { completedOn: completionDate }
              : {}),
          }),
        }
      );

      setSelectedEnrollment(null);

      setSuccess(
        isCompleting
          ? "Course completed successfully."
          : "Enrollment status updated successfully."
      );

      refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update enrollment status."
      );
    } finally {
      setSaving(false);
    }
  }

  async function transferEnrollment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selectedEnrollment || saving) return;

    if (!transferBatchId || !transferReason.trim()) {
      setError("Select destination batch and enter reason.");
      return;
    }

    if (
      !window.confirm(
        "Transfer this student to the selected batch?"
      )
    ) {
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await requestJSON(
        `${ROOT}/enrollments/${selectedEnrollment.id}/transfer`,
        {
          method: "POST",
          body: JSON.stringify({
            targetBatchId: transferBatchId,
            reason: transferReason.trim(),
          }),
        }
      );

      setSelectedEnrollment(null);
      setSuccess("Student transferred successfully.");
      refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Batch transfer failed."
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================================
  // ACCESS HANDLING
  // =========================================

  if (checking) {
    return (
      <main className={styles.center}>
        Checking Course Management access...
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
            className={styles.primaryButton}
            onClick={() => router.push("/admin/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>
      </main>
    );
  }

  // =========================================
  // MAIN PAGE
  // =========================================

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>
              SKYHUB ACADEMY MANAGEMENT SYSTEM
            </p>
            <h1>Course & Batch Management</h1>
            <p className={styles.subtitle}>
              Manage courses, batches and student enrollments
              from one centralized workspace.
            </p>
          </div>

          <button
            className={styles.secondaryButton}
            onClick={() => router.push("/admin/dashboard")}
          >
            ← Dashboard
          </button>
        </header>

        <section className={styles.summaryGrid}>
          <div className={styles.summaryCard}>
            <span>Courses Loaded</span>
            <strong>{courses.length}</strong>
            <small>Available in current data</small>
          </div>

          <div className={styles.summaryCard}>
            <span>Batches Loaded</span>
            <strong>{batches.length}</strong>
            <small>Available in current data</small>
          </div>

          <div className={styles.summaryCard}>
            <span>Current Tab Records</span>
            <strong>{pagination.total}</strong>
            <small>Total matching entries</small>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.tabs}>
            <button
              className={tab === "courses" ? styles.activeTab : ""}
              onClick={() => changeTab("courses")}
            >
              Courses
            </button>

            <button
              className={tab === "batches" ? styles.activeTab : ""}
              onClick={() => changeTab("batches")}
            >
              Batches
            </button>

            <button
              className={tab === "enrollments" ? styles.activeTab : ""}
              onClick={() => changeTab("enrollments")}
            >
              Student Enrollments
            </button>
          </div>

          <div className={styles.toolbar}>
            <div>
              <h2>
                {tab === "courses"
                  ? "Course Directory"
                  : tab === "batches"
                    ? "Batch Directory"
                    : "Student Enrollment Directory"}
              </h2>

              <p>
                {tab === "courses"
                  ? "Create and manage professional training courses."
                  : tab === "batches"
                    ? "Organize schedules, capacity and batch details."
                    : "Assign students to batches and manage their enrollment."}
              </p>
            </div>

            <div className={styles.toolbarActions}>
              <button
                className={styles.secondaryButton}
                onClick={refresh}
                disabled={loading}
              >
                ↻ Refresh
              </button>

              <button
                className={styles.primaryButton}
                onClick={
                  tab === "courses"
                    ? openCreateCourse
                    : tab === "batches"
                      ? openCreateBatch
                      : openCreateEnrollment
                }
              >
                {tab === "courses"
                  ? "+ Add Course"
                  : tab === "batches"
                    ? "+ Create Batch"
                    : "+ Enroll Student"}
              </button>
            </div>
          </div>

          {success && (
            <p className={styles.success} role="status">
              {success}
            </p>
          )}

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <div className={styles.searchRow}>
            <label className={styles.field}>
              Search Records
              <input
                type="search"
                value={search}
                placeholder={
                  tab === "courses"
                    ? "Search course name or code"
                    : tab === "batches"
                      ? "Search batch or course name"
                      : "Search student, course or batch"
                }
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
            </label>

            <span className={styles.recordCount}>
              {loading
                ? "Loading..."
                : `${pagination.total} Records`}
            </span>
          </div>

          {/* COURSE DIRECTORY */}

          {tab === "courses" && (
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Course Code</th>
                    <th>Course Name</th>
                    <th>Duration</th>
                    <th>Standard Fee</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {courses.length === 0 ? (
                    <tr>
                      <td colSpan={6} className={styles.empty}>
                        {loading
                          ? "Loading courses..."
                          : "No courses found."}
                      </td>
                    </tr>
                  ) : (
                    courses.map((course) => (
                      <tr key={course.id}>
                        <td>
                          <strong className={styles.code}>
                            {course.code}
                          </strong>
                        </td>

                        <td>
                          <strong>{course.name}</strong>
                          {course.description && (
                            <small className={styles.subline}>
                              {course.description.length > 85
                                ? `${course.description.slice(0, 85)}...`
                                : course.description}
                            </small>
                          )}
                        </td>

                        <td>{course.duration || "—"}</td>

                        <td>
                          {formatMoney(course.standardFee)}
                        </td>

                        <td>
                          <span
                            className={`${styles.badge} ${
                              course.status === "ACTIVE"
                                ? styles.badgeSuccess
                                : styles.badgeMuted
                            }`}
                          >
                            {labelStatus(course.status)}
                          </span>
                        </td>

                        <td>
                          <button
                            className={styles.actionButton}
                            onClick={() => openEditCourse(course)}
                          >
                            Edit Course
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* BATCH DIRECTORY */}

          {tab === "batches" && (
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Batch</th>
                    <th>Course</th>
                    <th>Start Date</th>
                    <th>Schedule</th>
                    <th>Capacity</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {batches.length === 0 ? (
                    <tr>
                      <td colSpan={7} className={styles.empty}>
                        {loading
                          ? "Loading batches..."
                          : "No batches found."}
                      </td>
                    </tr>
                  ) : (
                    batches.map((batch) => (
                      <tr key={batch.id}>
                        <td>
                          <strong className={styles.code}>
                            {batch.batchCode}
                          </strong>
                          <small className={styles.subline}>
                            {batch.title || "—"}
                          </small>
                        </td>

                        <td>{batch.course.name}</td>
                        <td>{formatDate(batch.startDate)}</td>
                        <td>{batch.schedule || "—"}</td>
                        <td>
                          {batch.capacity ?? "Unlimited"}
                        </td>

                        <td>
                          <span
                            className={`${styles.badge} ${
                              batch.status === "RUNNING"
                                ? styles.badgeSuccess
                                : batch.status === "PLANNED"
                                  ? styles.badgeInfo
                                  : styles.badgeMuted
                            }`}
                          >
                            {labelStatus(batch.status)}
                          </span>
                        </td>

                        <td>
                          <button
                            className={styles.actionButton}
                            onClick={() => openEditBatch(batch)}
                          >
                            Edit Batch
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* ENROLLMENT DIRECTORY */}

          {tab === "enrollments" && (
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Batch</th>
                    <th>Enrollment Fee</th>
                    <th>Status</th>
                    <th>Enrolled</th>
<th>Completed On</th>
<th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {enrollments.length === 0 ? (
                    <tr>
                      <td colSpan={8} className={styles.empty}>
                        {loading
                          ? "Loading enrollments..."
                          : "No enrollments found."}
                      </td>
                    </tr>
                  ) : (
                    enrollments.map((enrollment) => (
                      <tr key={enrollment.id}>
                        <td>
                          <strong>
                            {enrollment.student.fullName}
                          </strong>
                          <small className={styles.subline}>
                            {enrollment.student.studentId}
                          </small>
                        </td>

                        <td>{enrollment.course.name}</td>
                        <td>{enrollment.batch.batchCode}</td>

                        <td>
                          {formatMoney(
                            enrollment.feeAtEnrollment
                          )}
                        </td>

                        <td>
                          <span
                            className={`${styles.badge} ${
                              enrollment.status === "ACTIVE"
                                ? styles.badgeSuccess
                                : enrollment.status === "PENDING"
                                  ? styles.badgeInfo
                                  : styles.badgeMuted
                            }`}
                          >
                            {labelStatus(enrollment.status)}
                          </span>
                        </td>

                        <td>
  {formatDate(enrollment.enrolledOn)}
</td>

<td>
  {enrollment.status === "COMPLETED"
    ? enrollment.completedOn
      ? formatDate(enrollment.completedOn)
      : "Not recorded"
    : "—"}
</td>

                        <td>
                          <button
                            className={styles.actionButton}
                            onClick={() =>
                              void openEnrollment(enrollment)
                            }
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINATION */}

          <div className={styles.pagination}>
            <span>
              Page {page} of{" "}
              {Math.max(1, pagination.totalPages)}
            </span>

            <div>
              <button
                disabled={page <= 1 || loading}
                onClick={() =>
                  setPage((value) => Math.max(1, value - 1))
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
        </section>
      </div>

      {/* =====================================
          COURSE CREATE / EDIT MODAL
      ===================================== */}

      {showCourseForm && (
        <div className={styles.overlay}>
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label="Course form"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>COURSE MANAGEMENT</p>
                <h2>
                  {editingCourseId
                    ? "Edit Course"
                    : "Create New Course"}
                </h2>
              </div>

              <button
                className={styles.closeButton}
                disabled={saving}
                onClick={() => setShowCourseForm(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form
              className={styles.modalBody}
              onSubmit={saveCourse}
            >
              <div className={styles.formGrid}>
                <label className={styles.field}>
                  Course Code *
                  <input
                    required
                    maxLength={40}
                    disabled={!!editingCourseId}
                    value={courseForm.code}
                    placeholder="AIR-TICKETING"
                    onChange={(event) =>
                      setCourseForm((current) => ({
                        ...current,
                        code: event.target.value.toUpperCase(),
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Course Name *
                  <input
                    required
                    maxLength={180}
                    value={courseForm.name}
                    placeholder="Air Ticketing & Airline Reservation"
                    onChange={(event) =>
                      setCourseForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Duration
                  <input
                    maxLength={100}
                    value={courseForm.duration}
                    placeholder="2 Months"
                    onChange={(event) =>
                      setCourseForm((current) => ({
                        ...current,
                        duration: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Standard Course Fee (BDT) *
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={courseForm.standardFee}
                    placeholder="20000"
                    onChange={(event) =>
                      setCourseForm((current) => ({
                        ...current,
                        standardFee: event.target.value,
                      }))
                    }
                  />
                </label>

                {editingCourseId && (
                  <label className={styles.field}>
                    Course Status
                    <select
                      value={courseForm.status}
                      onChange={(event) =>
                        setCourseForm((current) => ({
                          ...current,
                          status: event.target.value as CourseStatus,
                        }))
                      }
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  </label>
                )}

                <label
                  className={`${styles.field} ${styles.fullWidth}`}
                >
                  Course Description
                  <textarea
                    rows={3}
                    value={courseForm.description}
                    onChange={(event) =>
                      setCourseForm((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                  />
                </label>

                <label
                  className={`${styles.field} ${styles.fullWidth}`}
                >
                  Course Syllabus
                  <textarea
                    rows={4}
                    value={courseForm.syllabus}
                    onChange={(event) =>
                      setCourseForm((current) => ({
                        ...current,
                        syllabus: event.target.value,
                      }))
                    }
                  />
                </label>

                <label
                  className={`${styles.field} ${styles.fullWidth}`}
                >
                  Prerequisites
                  <textarea
                    rows={2}
                    value={courseForm.prerequisites}
                    onChange={(event) =>
                      setCourseForm((current) => ({
                        ...current,
                        prerequisites: event.target.value,
                      }))
                    }
                  />
                </label>
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={saving}
                  onClick={() => setShowCourseForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className={styles.primaryButton}
                >
                  {saving
                    ? "Saving..."
                    : editingCourseId
                      ? "Save Changes"
                      : "Create Course"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* =====================================
          BATCH CREATE / EDIT MODAL
      ===================================== */}

      {showBatchForm && (
        <div className={styles.overlay}>
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label="Batch form"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>BATCH MANAGEMENT</p>
                <h2>
                  {editingBatchId
                    ? "Edit Batch"
                    : "Create New Batch"}
                </h2>
              </div>

              <button
                className={styles.closeButton}
                disabled={saving}
                onClick={() => setShowBatchForm(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form
              className={styles.modalBody}
              onSubmit={saveBatch}
            >
              <div className={styles.formGrid}>
                <label className={styles.field}>
                  Select Course *
                  <select
                    required
                    disabled={!!editingBatchId}
                    value={batchForm.courseId}
                    onChange={(event) =>
                      setBatchForm((current) => ({
                        ...current,
                        courseId: event.target.value,
                      }))
                    }
                  >
                    <option value="">Select Course</option>
                    {courses.map((course) => (
                      <option
                        key={course.id}
                        value={course.id}
                      >
                        {course.name} ({course.code})
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  Batch Code *
                  <input
                    required
                    disabled={!!editingBatchId}
                    maxLength={60}
                    value={batchForm.batchCode}
                    placeholder="BATCH-78"
                    onChange={(event) =>
                      setBatchForm((current) => ({
                        ...current,
                        batchCode: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Batch Title
                  <input
                    maxLength={180}
                    value={batchForm.title}
                    placeholder="78th Air Ticketing Batch"
                    onChange={(event) =>
                      setBatchForm((current) => ({
                        ...current,
                        title: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Capacity
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    value={batchForm.capacity}
                    placeholder="30"
                    onChange={(event) =>
                      setBatchForm((current) => ({
                        ...current,
                        capacity: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  Start Date
                  <input
                    type="date"
                    value={batchForm.startDate}
                    onChange={(event) =>
                      setBatchForm((current) => ({
                        ...current,
                        startDate: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className={styles.field}>
                  End Date
                  <input
                    type="date"
                    value={batchForm.endDate}
                    onChange={(event) =>
                      setBatchForm((current) => ({
                        ...current,
                        endDate: event.target.value,
                      }))
                    }
                  />
                </label>

                <label
                  className={`${styles.field} ${styles.fullWidth}`}
                >
                  Class Schedule
                  <input
                    maxLength={180}
                    value={batchForm.schedule}
                    placeholder="Saturday, Monday & Wednesday — 10 AM"
                    onChange={(event) =>
                      setBatchForm((current) => ({
                        ...current,
                        schedule: event.target.value,
                      }))
                    }
                  />
                </label>

                {editingBatchId && (
                  <label className={styles.field}>
                    Batch Status
                    <select
                      value={batchForm.status}
                      onChange={(event) =>
                        setBatchForm((current) => ({
                          ...current,
                          status: event.target.value as BatchStatus,
                        }))
                      }
                    >
                      <option value="PLANNED">Planned</option>
                      <option value="RUNNING">Running</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </label>
                )}
              </div>

              <p className={styles.notice}>
                Instructor assignment will be connected to the
                Instructor Management module. Capacity left blank
                means no fixed seat limit.
              </p>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={saving}
                  onClick={() => setShowBatchForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className={styles.primaryButton}
                >
                  {saving
                    ? "Saving..."
                    : editingBatchId
                      ? "Save Batch"
                      : "Create Batch"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* =====================================
          STUDENT ENROLLMENT MODAL
      ===================================== */}

      {showEnrollmentForm && (
        <div className={styles.overlay}>
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label="Enroll student"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>STUDENT ENROLLMENT</p>
                <h2>Enroll Student</h2>
              </div>

              <button
                className={styles.closeButton}
                disabled={saving}
                onClick={() => setShowEnrollmentForm(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form
              className={styles.modalBody}
              onSubmit={saveEnrollment}
            >
              <div className={styles.formGrid}>
                <label className={styles.field}>
                  Select Student *
                  <select
                    required
                    value={selectedStudentId}
                    onChange={(event) =>
                      setSelectedStudentId(event.target.value)
                    }
                  >
                    <option value="">Choose Student</option>

                    {students
                      .filter((student) => student.isActive)
                      .map((student) => (
                        <option
                          key={student.id}
                          value={student.id}
                        >
                          {student.fullName} — {student.studentId}
                        </option>
                      ))}
                  </select>
                </label>

                <label className={styles.field}>
                  Select Batch *
                  <select
                    required
                    value={selectedBatchId}
                    onChange={(event) =>
                      setSelectedBatchId(event.target.value)
                    }
                  >
                    <option value="">Choose Batch</option>

                    {batches
                      .filter(
                        (batch) =>
                          (batch.status === "PLANNED" ||
                            batch.status === "RUNNING") &&
                          batch.course.status === "ACTIVE"
                      )
                      .map((batch) => (
                        <option
                          key={batch.id}
                          value={batch.id}
                        >
                          {batch.course.name} — {batch.batchCode}
                        </option>
                      ))}
                  </select>
                </label>

                <label
                  className={`${styles.field} ${styles.fullWidth}`}
                >
                  Enrollment Notes
                  <textarea
                    rows={3}
                    maxLength={2000}
                    value={enrollmentNotes}
                    placeholder="Optional enrollment remarks"
                    onChange={(event) =>
                      setEnrollmentNotes(event.target.value)
                    }
                  />
                </label>
              </div>

              <p className={styles.notice}>
                Enrollment starts in Pending status. The system
                checks course duplicates and batch capacity
                before creating a record.
              </p>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={saving}
                  onClick={() => setShowEnrollmentForm(false)}
                >
                  Cancel
                </button>

                <button
                  className={styles.primaryButton}
                  disabled={saving}
                  type="submit"
                >
                  {saving ? "Enrolling..." : "Confirm Enrollment"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* =====================================
          ENROLLMENT MANAGEMENT MODAL
      ===================================== */}

      {selectedEnrollment && (
        <div className={styles.overlay}>
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label="Enrollment management"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>ENROLLMENT DETAILS</p>
                <h2>{selectedEnrollment.student.fullName}</h2>
                <span className={styles.code}>
                  {selectedEnrollment.student.studentId}
                </span>
              </div>

              <button
                className={styles.closeButton}
                disabled={saving}
                onClick={() => setSelectedEnrollment(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.detailGrid}>
                <div>
                  <small>Course</small>
                  <strong>{selectedEnrollment.course.name}</strong>
                </div>

                <div>
                  <small>Batch</small>
                  <strong>{selectedEnrollment.batch.batchCode}</strong>
                </div>

                <div>
                  <small>Enrollment Fee</small>
                  <strong>
                    {formatMoney(selectedEnrollment.feeAtEnrollment)}
                  </strong>
                </div>

                <div>
  <small>Current Status</small>
  <strong>
    {labelStatus(selectedEnrollment.status)}
  </strong>
</div>

<div>
  <small>Enrollment Date</small>
  <strong>
    {formatDate(selectedEnrollment.enrolledOn)}
  </strong>
</div>

<div>
  <small>Completion Date</small>
  <strong>
    {selectedEnrollment.status === "COMPLETED"
      ? selectedEnrollment.completedOn
        ? formatDate(selectedEnrollment.completedOn)
        : "Not recorded"
      : "Not completed"}
  </strong>
</div>
              </div>

              {allowedTransitions[selectedEnrollment.status].length >
                0 && (
                <section className={styles.modalSection}>
                  <h3>Update Enrollment Status</h3>

                  <div className={styles.formGrid}>
                    <label className={styles.field}>
                      New Status
                      <select
                        value={statusValue}
                        onChange={(event) =>
                          setStatusValue(
                            event.target.value as EnrollmentStatus
                          )
                        }
                      >
                        {allowedTransitions[
                          selectedEnrollment.status
                        ].map((status) => (
                          <option key={status} value={status}>
                            {labelStatus(status)}
                          </option>
                        ))}
                      </select>
                    </label>

                    {statusValue === "COMPLETED" && (
  <label className={styles.field}>
    Course Completion Date *
    <input
      type="date"
      required
      disabled={saving}
      min={selectedEnrollment.enrolledOn}
      max={getBangladeshToday()}
      value={completionDate}
      onChange={(event) =>
        setCompletionDate(event.target.value)
      }
    />
  </label>
)}

<label className={styles.field}>
  Reason (Optional)
  <input
    value={statusReason}
    maxLength={2000}
    onChange={(event) =>
      setStatusReason(event.target.value)
    }
  />
</label>
                  </div>

                  <div className={styles.formActions}>
                    <button
                      className={styles.primaryButton}
                      disabled={saving}
                      onClick={() => void changeEnrollmentStatus()}
                    >
                      Update Status
                    </button>
                  </div>
                </section>
              )}

              {["PENDING", "ACTIVE", "ON_HOLD"].includes(
                selectedEnrollment.status
              ) && (
                <section className={styles.modalSection}>
                  <h3>Transfer to Another Batch</h3>

                  <form onSubmit={transferEnrollment}>
                    <div className={styles.formGrid}>
                      <label className={styles.field}>
                        Destination Batch
                        <select
                          required
                          value={transferBatchId}
                          onChange={(event) =>
                            setTransferBatchId(event.target.value)
                          }
                        >
                          <option value="">
                            Select Destination Batch
                          </option>

                          {batches
                            .filter(
                              (batch) =>
                                batch.course.id ===
                                  selectedEnrollment.course.id &&
                                batch.id !==
                                  selectedEnrollment.batch.id &&
                                (batch.status === "PLANNED" ||
                                  batch.status === "RUNNING")
                            )
                            .map((batch) => (
                              <option
                                key={batch.id}
                                value={batch.id}
                              >
                                {batch.batchCode}
                              </option>
                            ))}
                        </select>
                      </label>

                      <label className={styles.field}>
                        Transfer Reason *
                        <input
                          required
                          minLength={3}
                          maxLength={2000}
                          value={transferReason}
                          placeholder="Reason for batch transfer"
                          onChange={(event) =>
                            setTransferReason(event.target.value)
                          }
                        />
                      </label>
                    </div>

                    <div className={styles.formActions}>
                      <button
                        type="submit"
                        className={styles.secondaryButton}
                        disabled={saving}
                      >
                        Transfer Student
                      </button>
                    </div>
                  </form>
                </section>
              )}

              <section className={styles.modalSection}>
                <h3>Enrollment Activity History</h3>

                {historyLoading ? (
                  <p className={styles.muted}>Loading history...</p>
                ) : history.length === 0 ? (
                  <p className={styles.muted}>
                    No history records found.
                  </p>
                ) : (
                  <div className={styles.timeline}>
                    {history.map((record) => (
                      <div
                        className={styles.timelineItem}
                        key={record.id}
                      >
                        <strong>
                          {labelStatus(record.action)}
                        </strong>

                        <small>
                          {formatDate(record.createdAt)}
                        </small>

                        {record.details && (
  <>
    {record.details.to === "COMPLETED" &&
      typeof record.details.completedOn === "string" && (
        <p>
          <strong>Course Completion Date: </strong>
          {formatDate(record.details.completedOn)}
        </p>
      )}

    <pre className={styles.historyDetails}>
      {JSON.stringify(record.details, null, 2)}
    </pre>
  </>
)}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <div className={styles.formActions}>
                <button
                  className={styles.secondaryButton}
                  onClick={() => setSelectedEnrollment(null)}
                  disabled={saving}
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

"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";

import { useRouter } from "next/navigation";

import {
  authenticatedFetch as apiRequest,
  readApiError as readError,
} from "../../lib/admin-auth";

import styles from "./student-management.module.css";

import StudentCourseEnrollments from "./StudentCourseEnrollments";
import StudentAttendance from "./StudentAttendance";
import StudentAcademic from "./StudentAcademic";
import StudentFinance from "./StudentFinance";
import StudentLifecycle from "./StudentLifecycle";

// =====================================
// TYPES
// =====================================

type Student = {
  id: string;
  studentId: string;
  fullName: string;
  phone: string;
  email: string | null;
  alternatePhone: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  presentAddress: string | null;
  permanentAddress: string | null;
  guardianName: string | null;
  guardianPhone: string | null;
  emergencyContact: string | null;
  isActive: boolean;
  createdAt: string;
};

type Education = {
  id: string;
  qualification: string;
  institution: string | null;
  boardOrUniversity: string | null;
  subjectOrGroup: string | null;
  passingYear: string | null;
  result: string | null;
};

type Document = {
  id: string;
  documentType: string;
  fileName: string;
  mimeType: string | null;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  verificationNotes: string | null;
  createdAt: string;
  verifiedAt: string | null;
};

type Activity = {
  id: string;
  activityType: string;
  description: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
};

type Application = {
  id: string;
  applicationId: string;
  preferredCourse: string | null;
  status: string;
  channel: string;
  createdAt: string;
};

type Profile = {
  student: Student;
  educations: Education[];
  documents: Document[];
  applications: Application[];
  activities: Activity[];
};

type StudentList = {
  data: Student[];

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type ProfileTab =
  | "overview"
  | "personal"
  | "education"
  | "courses"
  | "attendance"
  | "academic"
  | "finance"
  | "lifecycle"
  | "documents"
  | "history";

type EducationForm = {
  qualification: string;
  institution: string;
  boardOrUniversity: string;
  subjectOrGroup: string;
  passingYear: string;
  result: string;
};

// =====================================
// DEFAULT EDUCATION FORM
// =====================================

const emptyEducation: EducationForm = {
  qualification: "",
  institution: "",
  boardOrUniversity: "",
  subjectOrGroup: "",
  passingYear: "",
  result: "",
};

// =====================================
// PERSONAL INFORMATION
// =====================================

const personalKeys = [
  "fullName",
  "phone",
  "email",
  "alternatePhone",
  "dateOfBirth",
  "gender",
  "presentAddress",
  "permanentAddress",
  "guardianName",
  "guardianPhone",
  "emergencyContact",
] as const;

type PersonalKey = (typeof personalKeys)[number];

type PersonalForm = Record<PersonalKey, string>;

const personalLabels: Record<PersonalKey, string> = {
  fullName: "Full Name",
  phone: "Phone Number",
  email: "Email Address",
  alternatePhone: "Alternate Phone",
  dateOfBirth: "Date of Birth",
  gender: "Gender",
  presentAddress: "Present Address",
  permanentAddress: "Permanent Address",
  guardianName: "Guardian Name",
  guardianPhone: "Guardian Phone",
  emergencyContact: "Emergency Contact",
};

const educationLabels: Record<
  keyof EducationForm,
  string
> = {
  qualification: "Qualification",
  institution: "Institution",
  boardOrUniversity: "Board / University",
  subjectOrGroup: "Subject / Group",
  passingYear: "Passing Year",
  result: "Result / GPA",
};

// =====================================
// HELPERS
// =====================================

function createPersonalForm(
  student: Student
): PersonalForm {
  return Object.fromEntries(
    personalKeys.map((key) => [
      key,
      student[key] == null
        ? ""
        : String(student[key]),
    ])
  ) as PersonalForm;
}

function formatDate(value?: string | null) {
  if (!value) return "—";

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

function friendly(value: string) {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(
      /\b\w/g,
      (letter) => letter.toUpperCase()
    );
}

// =====================================
// CENTRAL AUTHENTICATED JSON REQUEST
// =====================================

async function apiJSON<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await apiRequest(
    path,
    options
  );

  if (!response.ok) {
    throw new Error(
      await readError(response)
    );
  }

  return (await response.json()) as T;
}

// =====================================
// STUDENT MANAGEMENT PAGE
// =====================================

export default function StudentManagementPage() {
  const router = useRouter();

  const [checking, setChecking] =
    useState(true);

  const [authorized, setAuthorized] =
    useState(false);

  const [accessError, setAccessError] =
    useState("");

  const [students, setStudents] =
    useState<Student[]>([]);

  const [search, setSearch] =
    useState("");

  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [page, setPage] =
    useState(1);

  const [reload, setReload] =
    useState(0);

  const [loading, setLoading] =
    useState(false);

  const [listError, setListError] =
    useState("");

  const [pagination, setPagination] =
    useState({
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [profileLoading, setProfileLoading] =
    useState(false);

  const [profileTab, setProfileTab] =
  useState<ProfileTab>("overview");

const [historyLoading, setHistoryLoading] =
  useState(false);

  const [personal, setPersonal] =
    useState<PersonalForm | null>(null);

  const [editingPersonal, setEditingPersonal] =
    useState(false);

  const [educationForm, setEducationForm] =
    useState<EducationForm>({
      ...emptyEducation,
    });

  const [educationId, setEducationId] =
    useState<string | null>(null);

  const [documentType, setDocumentType] =
    useState("");

  const [documentFile, setDocumentFile] =
    useState<File | null>(null);

  const [fileInputKey, setFileInputKey] =
    useState(0);

  const [busy, setBusy] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  // =====================================
  // AUTHENTICATION
  // =====================================

  useEffect(() => {
    let active = true;

    async function verify() {
      try {
        const session = await apiJSON<{
          user?: {
            role?: string | null;
          };

          role?: string | null;
        }>("/auth/session");

        const role =
          session.user?.role ?? session.role;

        if (
          role !== "SUPER_ADMIN" &&
          role !== "ADMIN"
        ) {
          throw new Error(
            "You do not have permission to access Student Management."
          );
        }

        if (active) {
          setAuthorized(true);
        }
      } catch (error) {
        if (active) {
          setAccessError(
            error instanceof Error
              ? error.message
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
  // DEBOUNCED SEARCH
  // =====================================

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // =====================================
  // STUDENT DIRECTORY
  // =====================================

  const loadStudents = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "10",
    });

    if (debouncedSearch) {
      params.set(
        "search",
        debouncedSearch
      );
    }

    return apiJSON<StudentList>(
      `/students?${params.toString()}`
    );
  }, [page, debouncedSearch]);

  useEffect(() => {
    if (!authorized) return;

    let active = true;

    async function load() {
      setLoading(true);
      setListError("");

      try {
        const data = await loadStudents();

        if (!active) return;

        setStudents(data.data);
        setPagination(data.pagination);
      } catch (error) {
        if (active) {
          setListError(
            error instanceof Error
              ? error.message
              : "Failed to load students."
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
  }, [authorized, loadStudents, reload]);

  // =====================================
  // STUDENT PROFILE
  // =====================================

  async function loadProfile(studentId: string) {
    const data = await apiJSON<Profile>(
      `/students/${studentId}`
    );

    setProfile(data);

    setPersonal(
      createPersonalForm(data.student)
    );

    return data;
  }

  async function openProfile(studentId: string) {
    setProfile(null);
    setProfileLoading(true);
    setProfileTab("overview");
    setMessage("");
    setActionError("");
    setEditingPersonal(false);
    setEducationId(null);
    setEducationForm({ ...emptyEducation });

    try {
      await loadProfile(studentId);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to load student profile."
      );
    } finally {
      setProfileLoading(false);
    }
  }

 async function reloadProfile() {
  if (!profile) return;

  await loadProfile(profile.student.id);

  setReload((value) => value + 1);
}

// =====================================
// AUTOMATIC ACTIVITY HISTORY REFRESH
// =====================================

const historyStudentId = profile?.student.id;

useEffect(() => {
  if (
    profileTab !== "history" ||
    !historyStudentId
  ) {
    return;
  }

  let active = true;

  const controller = new AbortController();

  async function refreshHistory() {
    setHistoryLoading(true);
    setActionError("");

    try {
      const result = await apiJSON<Profile>(
        `/students/${historyStudentId}`,
        {
          signal: controller.signal,
          cache: "no-store",
        }
      );

      if (!active) return;

      setProfile((current) => {
        if (
          !current ||
          current.student.id !== historyStudentId
        ) {
          return current;
        }

        return {
          ...current,
          activities: result.activities,
        };
      });
    } catch (error) {
      if (!active) return;

      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to refresh activity history."
      );
    } finally {
      if (active) {
        setHistoryLoading(false);
      }
    }
  }

  void refreshHistory();

  return () => {
    active = false;
    controller.abort();
  };
}, [profileTab, historyStudentId]);

  // =====================================
  // UPDATE PERSONAL INFORMATION
  // =====================================

  async function savePersonal(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!profile || !personal || busy) {
      return;
    }

    setBusy(true);
    setMessage("");
    setActionError("");

    try {
      const payload = Object.fromEntries(
        personalKeys.map((key) => [
          key,
          personal[key].trim() || null,
        ])
      );

      await apiJSON(
        `/students/${profile.student.id}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        }
      );

      await reloadProfile();

      setEditingPersonal(false);

      setMessage(
        "Student profile updated successfully."
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Could not update profile."
      );
    } finally {
      setBusy(false);
    }
  }

  // =====================================
  // EDUCATION CRUD
  // =====================================

  function editEducation(education: Education) {
    setEducationId(education.id);

    setEducationForm({
      qualification: education.qualification,
      institution: education.institution ?? "",
      boardOrUniversity:
        education.boardOrUniversity ?? "",
      subjectOrGroup:
        education.subjectOrGroup ?? "",
      passingYear: education.passingYear ?? "",
      result: education.result ?? "",
    });

    setMessage("");
    setActionError("");
  }

  async function saveEducation(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!profile || busy) return;

    setBusy(true);
    setMessage("");
    setActionError("");

    try {
      const path = educationId
        ? `/students/${profile.student.id}/educations/${educationId}`
        : `/students/${profile.student.id}/educations`;

      const payload = Object.fromEntries(
        Object.entries(educationForm).map(
          ([key, value]) => [
            key,
            value.trim() ||
              (educationId ? null : undefined),
          ]
        )
      );

      await apiJSON(path, {
        method: educationId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      await reloadProfile();

      setEducationId(null);
      setEducationForm({ ...emptyEducation });

      setMessage(
        "Educational record saved successfully."
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to save educational record."
      );
    } finally {
      setBusy(false);
    }
  }

  async function deleteEducation(id: string) {
    if (!profile || busy) return;

    if (
      !window.confirm(
        "Delete this educational record? An activity entry will be kept."
      )
    ) {
      return;
    }

    setBusy(true);
    setMessage("");
    setActionError("");

    try {
      await apiJSON(
        `/students/${profile.student.id}/educations/${id}`,
        {
          method: "DELETE",
        }
      );

      await reloadProfile();

      setEducationId(null);
      setEducationForm({ ...emptyEducation });

      setMessage(
        "Educational record deleted."
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to delete record."
      );
    } finally {
      setBusy(false);
    }
  }

  // =====================================
  // DOCUMENT MANAGEMENT
  // =====================================

  async function uploadDocument(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!profile || !documentFile || busy) {
      return;
    }

    setBusy(true);
    setMessage("");
    setActionError("");

    try {
      const body = new FormData();

      body.append(
        "documentType",
        documentType.trim()
      );

      body.append(
        "file",
        documentFile
      );

      // Shared authentication supports FormData.
      // Browser handles multipart Content-Type.

      const response = await apiRequest(
        `/students/${profile.student.id}/documents`,
        {
          method: "POST",
          body,
        }
      );

      if (!response.ok) {
        throw new Error(
          await readError(response)
        );
      }

      await reloadProfile();

      setDocumentFile(null);
      setDocumentType("");

      setFileInputKey(
        (value) => value + 1
      );

      setMessage(
        "Document uploaded successfully."
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Document upload failed."
      );
    } finally {
      setBusy(false);
    }
  }

  async function downloadDocument(
    document: Document
  ) {
    if (!profile || busy) return;

    setBusy(true);
    setActionError("");

    try {
      const response = await apiRequest(
        `/students/${profile.student.id}/documents/${document.id}/download`
      );

      if (!response.ok) {
        throw new Error(
          await readError(response)
        );
      }

      const blob = await response.blob();

      const url =
        URL.createObjectURL(blob);

      const link =
        window.document.createElement("a");

      link.href = url;
      link.download = document.fileName;

      window.document.body.appendChild(link);

      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Document download failed."
      );
    } finally {
      setBusy(false);
    }
  }

  async function reviewDocument(
    document: Document,
    status: "VERIFIED" | "REJECTED"
  ) {
    if (!profile || busy) return;

    let notes =
      "Document reviewed and verified.";

    if (status === "REJECTED") {
      const reason = window.prompt(
        "Enter the reason for rejecting this document:"
      );

      if (!reason?.trim()) return;

      notes = reason.trim();
    }

    if (
      !window.confirm(
        `${
          status === "VERIFIED"
            ? "Verify"
            : "Reject"
        } this document?`
      )
    ) {
      return;
    }

    setBusy(true);
    setActionError("");
    setMessage("");

    try {
      await apiJSON(
        `/students/${profile.student.id}/documents/${document.id}/review`,
        {
          method: "POST",
          body: JSON.stringify({
            status,
            notes,
          }),
        }
      );

      await reloadProfile();

      setMessage(
        `Document ${status.toLowerCase()} successfully.`
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Document review failed."
      );
    } finally {
      setBusy(false);
    }
  }

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    setDocumentFile(
      event.target.files?.[0] || null
    );
  }

  // =====================================
  // ACCESS STATES
  // =====================================

  if (checking) {
    return (
      <main className={styles.center}>
        Verifying Student Management access...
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

        {/* PAGE HEADER */}

        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>
              STUDENT INFORMATION SYSTEM
            </p>

            <h1>Student Management</h1>

            <p className={styles.subtitle}>
              Manage student profiles, education,
              documents and history.
            </p>
          </div>

        <div className={styles.headerActions}>
  <button
    type="button"
    className={styles.primaryButton}
    onClick={() =>
      router.push(
        "/admin/dashboard/student-management/bulk-import"
      )
    }
  >
    ↑ Bulk Import Students
  </button>

  <button
    className={styles.secondaryButton}
    onClick={() =>
      router.push(
        "/admin/dashboard/admission-management"
      )
    }
  >
    + New Admission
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

        {/* STUDENT DIRECTORY */}

        <section className={styles.card}>
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.eyebrow}>
                STUDENT DIRECTORY
              </p>

              <h2>Registered Students</h2>
            </div>

            <button
              className={styles.secondaryButton}
              disabled={loading}
              onClick={() =>
                setReload((value) => value + 1)
              }
            >
              ↻ Refresh
            </button>
          </div>

          {/* SEARCH */}

          <div className={styles.searchRow}>
            <label className={styles.field}>
              Search Students

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search Student ID, name, phone or email"
              />
            </label>

            <div className={styles.recordCount}>
              {loading
                ? "Loading..."
                : `${pagination.total} Students`}
            </div>
          </div>

          {/* ERRORS */}

          {listError && (
            <p
              className={styles.error}
              role="alert"
            >
              {listError}
            </p>
          )}

          {actionError && !profile && (
            <p
              className={styles.error}
              role="alert"
            >
              {actionError}
            </p>
          )}

          {/* STUDENT TABLE */}

          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Student</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className={styles.empty}
                    >
                      {loading
                        ? "Loading..."
                        : "No students found."}
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <strong
                          className={styles.studentId}
                        >
                          {student.studentId}
                        </strong>
                      </td>

                      <td>
                        <strong>
                          {student.fullName}
                        </strong>

                        <small
                          className={styles.subline}
                        >
                          {student.email ||
                            "No email"}
                        </small>
                      </td>

                      <td>{student.phone}</td>

                      <td>
                        <span
                          className={
                            student.isActive
                              ? styles.activeBadge
                              : styles.inactiveBadge
                          }
                        >
                          {student.isActive
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      <td>
                        {formatDate(
                          student.createdAt
                        )}
                      </td>

                      <td>
                        <button
                          className={styles.viewButton}
                          onClick={() =>
                            void openProfile(
                              student.id
                            )
                          }
                        >
                          View Profile
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}

          <div className={styles.pagination}>
            <span>
              Page {page} of{" "}
              {Math.max(
                1,
                pagination.totalPages
              )}
            </span>

            <div>
              <button
                disabled={page <= 1 || loading}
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
        </section>
      </div>

      {/* STUDENT PROFILE MODAL */}

      {(profileLoading || profile) && (
        <div className={styles.overlay}>
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label="Student profile"
          >
            {profileLoading ? (
              <div className={styles.modalBody}>
                Loading student profile...
              </div>
            ) : profile ? (
              <>
                {/* PROFILE HEADER */}

                <div className={styles.modalHeader}>
                  <div>
                    <p className={styles.eyebrow}>
                      STUDENT PROFILE
                    </p>

                    <h2>
                      {profile.student.fullName}
                    </h2>

                    <span className={styles.studentId}>
                      {profile.student.studentId}
                    </span>
                  </div>

                  <button
                    className={styles.closeButton}
                    aria-label="Close student profile"
                    disabled={busy}
                    onClick={() => {
                      setProfile(null);
                      setActionError("");
                      setMessage("");
                    }}
                  >
                    ×
                  </button>
                </div>

                {/* PROFILE TABS */}

                <nav className={styles.profileTabs}>
                  {(
                    [
                      ["overview", "Overview"],
                      ["personal", "Personal Info"],
                      ["education", "Education"],
                      ["courses", "Courses & Enrollments"],
                      ["attendance", "Attendance"],
                      ["academic", "Academic"],
                      ["finance", "Finance"],
                      ["lifecycle", "Lifecycle"],
                      ["documents", "Documents"],
                      ["history", "History"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={
                        profileTab === key
                          ? styles.selectedTab
                          : ""
                      }
                      onClick={() => {
                        setProfileTab(key);
                        setMessage("");
                        setActionError("");
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </nav>

                {/* PROFILE BODY */}

                <div className={styles.modalBody}>
                  {message && (
                    <p
                      className={styles.success}
                      role="status"
                    >
                      {message}
                    </p>
                  )}

                  {actionError && (
                    <p
                      className={styles.error}
                      role="alert"
                    >
                      {actionError}
                    </p>
                  )}

                  {/* OVERVIEW */}

                  {profileTab === "overview" && (
                    <>
                      <h3>Student Overview</h3>

                      <div className={styles.infoGrid}>
                        {[
                          [
                            "Student ID",
                            profile.student.studentId,
                          ],
                          [
                            "Name",
                            profile.student.fullName,
                          ],
                          [
                            "Phone",
                            profile.student.phone,
                          ],
                          [
                            "Email",
                            profile.student.email || "—",
                          ],
                          [
                            "Status",
                            profile.student.isActive
                              ? "Active"
                              : "Inactive",
                          ],
                          [
                            "Registration Date",
                            formatDate(
                              profile.student.createdAt
                            ),
                          ],
                          [
                            "Education Records",
                            String(
                              profile.educations.length
                            ),
                          ],
                          [
                            "Documents",
                            String(
                              profile.documents.length
                            ),
                          ],
                        ].map(([label, value]) => (
                          <div
                            className={styles.infoItem}
                            key={label}
                          >
                            <small>{label}</small>

                            <strong>{value}</strong>
                          </div>
                        ))}
                      </div>

                      <h3>Admission History</h3>

                      {profile.applications.length === 0 ? (
                        <p className={styles.muted}>
                          No linked applications.
                        </p>
                      ) : (
                        <div className={styles.list}>
                          {profile.applications.map(
                            (application) => (
                              <div
                                className={styles.listItem}
                                key={application.id}
                              >
                                <div>
                                  <strong>
                                    {
                                      application.applicationId
                                    }
                                  </strong>

                                  <small>
                                    {application.preferredCourse ||
                                      "No course preference"}
                                  </small>
                                </div>

                                <span
                                  className={styles.statusTag}
                                >
                                  {friendly(
                                    application.status
                                  )}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      )}

                      <p className={styles.notice}>
  Manage course enrollments, attendance,
  academic performance and financial records
  through the respective tabs. The Lifecycle
  tab provides final examination history,
  certificates, employment, business support
  and student follow-up records.
</p>
                    </>
                  )}

                  {/* PERSONAL INFORMATION */}

                  {profileTab === "personal" &&
                    personal && (
                      <>
                        <div
                          className={styles.sectionHeader}
                        >
                          <h3>Personal Information</h3>

                          {!editingPersonal && (
                            <button
                              className={
                                styles.secondaryButton
                              }
                              onClick={() =>
                                setEditingPersonal(true)
                              }
                            >
                              Edit Information
                            </button>
                          )}
                        </div>

                        <form onSubmit={savePersonal}>
                          <div
                            className={styles.formGrid}
                          >
                            {personalKeys.map((key) => (
                              <label
                                className={styles.field}
                                key={key}
                              >
                                {personalLabels[key]}

                                <input
                                  type={
                                    key === "dateOfBirth"
                                      ? "date"
                                      : key === "email"
                                        ? "email"
                                        : "text"
                                  }
                                  value={personal[key]}
                                  readOnly={!editingPersonal}
                                  required={
                                    editingPersonal &&
                                    (
                                      key === "fullName" ||
                                      key === "phone"
                                    )
                                  }
                                  onChange={(event) =>
                                    setPersonal((current) =>
                                      current
                                        ? {
                                            ...current,
                                            [key]:
                                              event.target.value,
                                          }
                                        : current
                                    )
                                  }
                                />
                              </label>
                            ))}
                          </div>

                          {editingPersonal && (
                            <div
                              className={styles.formActions}
                            >
                              <button
                                className={
                                  styles.secondaryButton
                                }
                                type="button"
                                disabled={busy}
                                onClick={() => {
                                  setPersonal(
                                    createPersonalForm(
                                      profile.student
                                    )
                                  );

                                  setEditingPersonal(false);
                                }}
                              >
                                Cancel
                              </button>

                              <button
                                className={
                                  styles.primaryButton
                                }
                                type="submit"
                                disabled={busy}
                              >
                                {busy
                                  ? "Saving..."
                                  : "Save Changes"}
                              </button>
                            </div>
                          )}
                        </form>
                      </>
                    )}

                  {/* EDUCATIONAL RECORDS */}

                  {profileTab === "education" && (
                    <>
                      <h3>Educational Background</h3>

                      <div className={styles.list}>
                        {profile.educations.length === 0 && (
                          <p className={styles.muted}>
                            No educational records added yet.
                          </p>
                        )}

                        {profile.educations.map(
                          (education) => (
                            <div
                              className={styles.listItem}
                              key={education.id}
                            >
                              <div>
                                <strong>
                                  {education.qualification}
                                </strong>

                                <small>
                                  {education.institution ||
                                    "—"}

                                  {" • "}

                                  {education.passingYear ||
                                    "Year not set"}
                                </small>

                                <small>
                                  {education.result ||
                                    "No result"}
                                </small>
                              </div>

                              <div
                                className={styles.itemActions}
                              >
                                <button
                                  disabled={busy}
                                  onClick={() =>
                                    editEducation(education)
                                  }
                                >
                                  Edit
                                </button>

                                <button
                                  disabled={busy}
                                  className={
                                    styles.dangerButton
                                  }
                                  onClick={() =>
                                    void deleteEducation(
                                      education.id
                                    )
                                  }
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          )
                        )}
                      </div>

                      {/* EDUCATION FORM */}

                      <form
                        className={styles.editor}
                        onSubmit={saveEducation}
                      >
                        <h3>
                          {educationId
                            ? "Edit Educational Record"
                            : "Add Educational Record"}
                        </h3>

                        <div className={styles.formGrid}>
                          {(
                            Object.keys(
                              educationLabels
                            ) as (keyof EducationForm)[]
                          ).map((key) => (
                            <label
                              className={styles.field}
                              key={key}
                            >
                              {educationLabels[key]}

                              <input
                                value={educationForm[key]}
                                required={
                                  key === "qualification"
                                }
                                maxLength={
                                  key === "institution"
                                    ? 180
                                    : 120
                                }
                                onChange={(event) =>
                                  setEducationForm(
                                    (current) => ({
                                      ...current,
                                      [key]:
                                        event.target.value,
                                    })
                                  )
                                }
                                placeholder={
                                  educationLabels[key]
                                }
                              />
                            </label>
                          ))}
                        </div>

                        <div
                          className={styles.formActions}
                        >
                          {educationId && (
                            <button
                              type="button"
                              className={
                                styles.secondaryButton
                              }
                              onClick={() => {
                                setEducationId(null);

                                setEducationForm({
                                  ...emptyEducation,
                                });
                              }}
                            >
                              Cancel Edit
                            </button>
                          )}

                          <button
                            className={styles.primaryButton}
                            type="submit"
                            disabled={busy}
                          >
                            {busy
                              ? "Saving..."
                              : educationId
                                ? "Save Education"
                                : "+ Add Education"}
                          </button>
                        </div>
                      </form>
                    </>
                  )}

                  {/* COURSES & ENROLLMENTS */}

                  {profileTab === "courses" && (
                    <StudentCourseEnrollments
                      key={profile.student.id}
                      studentId={profile.student.id}
                    />
                  )}

                  {/* STUDENT ATTENDANCE */}

                  {profileTab === "attendance" && (
                    <StudentAttendance
                      key={profile.student.id}
                      studentId={profile.student.id}
                    />
                  )}

                  {/* ACADEMIC PERFORMANCE */}

                  {profileTab === "academic" && (
                    <StudentAcademic
                      key={profile.student.id}
                      studentId={profile.student.id}
                    />
                  )}

                {/* STUDENT FINANCE */}

{profileTab === "finance" && (
  <StudentFinance
    key={profile.student.id}
    studentId={profile.student.id}
  />
)}

{/* STUDENT LIFECYCLE */}

{profileTab === "lifecycle" && (
  <StudentLifecycle
    key={profile.student.id}
    studentId={profile.student.id}
  />
)}

                  {/* DOCUMENTS */}

                  {profileTab === "documents" && (
                    <>
                      <h3>Student Documents</h3>

                      <div className={styles.list}>
                        {profile.documents.length === 0 && (
                          <p className={styles.muted}>
                            No uploaded documents.
                          </p>
                        )}

                        {profile.documents.map(
                          (document) => (
                            <div
                              className={styles.listItem}
                              key={document.id}
                            >
                              <div>
                                <strong>
                                  {document.documentType}
                                </strong>

                                <small>
                                  {document.fileName}
                                </small>

                                <small>
                                  Status:{" "}
                                  {friendly(
                                    document.status
                                  )}
                                </small>

                                {document.verificationNotes && (
                                  <small>
                                    Notes:{" "}
                                    {
                                      document.verificationNotes
                                    }
                                  </small>
                                )}
                              </div>

                              <div
                                className={styles.itemActions}
                              >
                                <button
                                  disabled={busy}
                                  onClick={() =>
                                    void downloadDocument(
                                      document
                                    )
                                  }
                                >
                                  Download
                                </button>

                                {document.status === "PENDING" && (
                                  <>
                                    <button
                                      disabled={busy}
                                      onClick={() =>
                                        void reviewDocument(
                                          document,
                                          "VERIFIED"
                                        )
                                      }
                                    >
                                      Verify
                                    </button>

                                    <button
                                      className={
                                        styles.dangerButton
                                      }
                                      disabled={busy}
                                      onClick={() =>
                                        void reviewDocument(
                                          document,
                                          "REJECTED"
                                        )
                                      }
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          )
                        )}
                      </div>

                      {/* DOCUMENT UPLOAD FORM */}

                      <form
                        className={styles.editor}
                        onSubmit={uploadDocument}
                      >
                        <h3>Upload New Document</h3>

                        <div className={styles.formGrid}>
                          <label className={styles.field}>
                            Document Type

                            <select
                              required
                              value={documentType}
                              onChange={(event) =>
                                setDocumentType(
                                  event.target.value
                                )
                              }
                            >
                              <option value="">
                                Select Type
                              </option>

                              <option value="NID">
                                NID
                              </option>

                              <option value="Birth Certificate">
                                Birth Certificate
                              </option>

                              <option value="Educational Certificate">
                                Educational Certificate
                              </option>

                              <option value="Transcript">
                                Transcript
                              </option>

                              <option value="CV">
                                CV
                              </option>

                              <option value="Other">
                                Other
                              </option>
                            </select>
                          </label>

                          <label className={styles.field}>
                            Select File (Maximum 5 MB)

                            <input
                              key={fileInputKey}
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              required
                              onChange={handleFileChange}
                            />
                          </label>
                        </div>

                        <div
                          className={styles.formActions}
                        >
                          <button
                            className={styles.primaryButton}
                            disabled={busy || !documentFile}
                            type="submit"
                          >
                            {busy
                              ? "Uploading..."
                              : "Upload Document"}
                          </button>
                        </div>
                      </form>
                    </>
                  )}

                  {/* ACTIVITY HISTORY */}

                  {profileTab === "history" && (
                    <>
                      <h3>Student Activity Timeline</h3>

{historyLoading && (
  <p
    className={styles.muted}
    role="status"
  >
    Refreshing activity history...
  </p>
)}

<div
  className={styles.timeline}
  aria-busy={historyLoading}
>
                        {profile.activities.length === 0 && (
                          <p className={styles.muted}>
                            No activities found.
                          </p>
                        )}

                        {profile.activities.map(
                          (activity) => (
                            <div
                              key={activity.id}
                              className={styles.timelineItem}
                            >
                              <span
                                className={styles.timelineDot}
                              />

                              <div>
                                <strong>
                                  {friendly(
                                    activity.activityType
                                  )}
                                </strong>

                                <p>
                                  {activity.description}
                                </p>

                                <small>
                                  {formatDate(
                                    activity.createdAt
                                  )}
                                </small>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : null}
          </section>
        </div>
      )}
    </main>
  );
}
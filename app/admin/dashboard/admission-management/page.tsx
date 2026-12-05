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
  readApiError as readError,
} from "../../lib/admin-auth";

import styles from "./admission-management.module.css";

// =====================================
// TYPES
// =====================================

type Role = "SUPER_ADMIN" | "ADMIN" | "STAFF";

type AdmissionStatus =
  | "ENQUIRY"
  | "COUNSELING"
  | "APPLICATION_SUBMITTED"
  | "MISSING_INFORMATION"
  | "ON_HOLD"
  | "APPROVED"
  | "ENROLLED"
  | "REJECTED";

type Channel =
  | "ONLINE"
  | "OFFLINE"
  | "STAFF_ASSISTED";

type EditableStatus = Exclude<
  AdmissionStatus,
  "APPROVED" | "ENROLLED"
>;

type Tab = "register" | "applications";

type SessionResponse = {
  user?: {
    role?: string | null;
  };

  role?: string | null;
};

type Admission = {
  id: string;
  applicationId: string;
  fullName: string;
  phone: string;
  email: string | null;
  alternatePhone: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  address: string | null;
  educationLevel: string | null;
  institution: string | null;
  preferredCourse: string | null;
  referralSource: string | null;
  channel: Channel;
  status: AdmissionStatus;
  reviewNotes: string | null;
  submittedAt: string | null;
  approvedAt: string | null;
  createdAt: string;

  student?: {
    id: string;
    studentId: string;
    fullName: string;
  } | null;
};

type AdmissionList = {
  data: Admission[];

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type Registration = {
  fullName: string;
  phone: string;
  email: string;
  alternatePhone: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  educationLevel: string;
  institution: string;
  preferredCourse: string;
  referralSource: string;
};

// =====================================
// DEFAULT FORM
// =====================================

const EMPTY_FORM: Registration = {
  fullName: "",
  phone: "",
  email: "",
  alternatePhone: "",
  dateOfBirth: "",
  gender: "",
  address: "",
  educationLevel: "",
  institution: "",
  preferredCourse: "",
  referralSource: "",
};

// =====================================
// APPLICATION STATUSES
// =====================================

const STATUSES: AdmissionStatus[] = [
  "ENQUIRY",
  "COUNSELING",
  "APPLICATION_SUBMITTED",
  "MISSING_INFORMATION",
  "ON_HOLD",
  "APPROVED",
  "ENROLLED",
  "REJECTED",
];

const EDITABLE_STATUSES: EditableStatus[] = [
  "ENQUIRY",
  "COUNSELING",
  "APPLICATION_SUBMITTED",
  "MISSING_INFORMATION",
  "ON_HOLD",
  "REJECTED",
];

// =====================================
// COURSES
// =====================================

const COURSES = [
  "Air Ticketing & Airline Reservation",
  "Global Visa & Processing",
  "GDS Mastery Pro",
  "NDC Reservation",
  "Travel Agency & Accounts Management",
];

// =====================================
// FORMATTERS
// =====================================

function niceStatus(value: string) {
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

function niceDate(value?: string | null) {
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

// =====================================
// ADMISSION MANAGEMENT PAGE
// =====================================

export default function AdmissionManagementPage() {
  const router = useRouter();

  const [checking, setChecking] =
    useState(true);

  const [role, setRole] =
    useState<Role | null>(null);

  const [authError, setAuthError] =
    useState("");

  const [tab, setTab] =
    useState<Tab>("register");

  const [form, setForm] =
    useState<Registration>(EMPTY_FORM);

  const [saving, setSaving] =
    useState(false);

  const [created, setCreated] =
    useState<Admission | null>(null);

  const [formError, setFormError] =
    useState("");

  const [items, setItems] =
    useState<Admission[]>([]);

  const [page, setPage] =
    useState(1);

  const [search, setSearch] =
    useState("");

  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [channelFilter, setChannelFilter] =
    useState("ALL");

  const [pagination, setPagination] =
    useState({
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });

  const [reload, setReload] =
    useState(0);

  const [loading, setLoading] =
    useState(false);

  const [listError, setListError] =
    useState("");

  const [selected, setSelected] =
    useState<Admission | null>(null);

  const [reviewStatus, setReviewStatus] =
    useState<EditableStatus>(
      "APPLICATION_SUBMITTED"
    );

  const [reviewNotes, setReviewNotes] =
    useState("");

  const [actionBusy, setActionBusy] =
    useState(false);

  const [actionError, setActionError] =
    useState("");

  const [actionSuccess, setActionSuccess] =
    useState("");

  // =====================================
  // VERIFY ADMISSION ACCESS
  // Uses Central Authentication Utility
  // =====================================

  useEffect(() => {
    let mounted = true;

    async function check() {
      try {
        const response =
          await authenticatedFetch(
            "/auth/session"
          );

        if (!response.ok) {
          throw new Error(
            await readError(response)
          );
        }

        const result: SessionResponse =
          await response.json();

        const accountRole =
          result.user?.role ?? result.role;

        if (
          ![
            "SUPER_ADMIN",
            "ADMIN",
            "STAFF",
          ].includes(accountRole || "")
        ) {
          throw new Error(
            "Your account cannot access admission management."
          );
        }

        if (mounted) {
          setRole(accountRole as Role);
        }
      } catch (error) {
        if (mounted) {
          setAuthError(
            error instanceof Error
              ? error.message
              : "Access could not be verified."
          );
        }
      } finally {
        if (mounted) {
          setChecking(false);
        }
      }
    }

    void check();

    return () => {
      mounted = false;
    };
  }, []);

  // =====================================
  // DEBOUNCED SEARCH
  // =====================================

  useEffect(() => {
    const handle = setTimeout(
      () => setDebouncedSearch(search.trim()),
      350
    );

    return () => clearTimeout(handle);
  }, [search]);

  // =====================================
  // FETCH ADMISSION APPLICATIONS
  // =====================================

  const fetchApplications =
    useCallback(async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      if (statusFilter !== "ALL") {
        params.set("status", statusFilter);
      }

      if (channelFilter !== "ALL") {
        params.set("channel", channelFilter);
      }

      const response =
        await authenticatedFetch(
          `/admissions?${params}`
        );

      if (!response.ok) {
        throw new Error(
          await readError(response)
        );
      }

      return (
        await response.json()
      ) as AdmissionList;
    }, [
      page,
      debouncedSearch,
      statusFilter,
      channelFilter,
    ]);

  // =====================================
  // LOAD APPLICATIONS
  // =====================================

  useEffect(() => {
    if (!role || tab !== "applications") {
      return;
    }

    let active = true;

    async function load() {
      setLoading(true);
      setListError("");

      try {
        const result =
          await fetchApplications();

        if (active) {
          setItems(result.data);
          setPagination(result.pagination);
        }
      } catch (error) {
        if (active) {
          setListError(
            error instanceof Error
              ? error.message
              : "Cannot load applications."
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
  }, [
    role,
    tab,
    fetchApplications,
    reload,
  ]);

  // =====================================
  // UPDATE REGISTRATION FIELD
  // =====================================

  function setField<
    K extends keyof Registration
  >(
    key: K,
    value: Registration[K]
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  // =====================================
  // CREATE STUDENT APPLICATION
  // =====================================

  async function submitRegistration(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setFormError("");
    setCreated(null);

    try {
      const data = Object.fromEntries(
        Object.entries(form)
          .map(([key, value]) => [
            key,
            value.trim(),
          ])
          .filter(([, value]) =>
            Boolean(value)
          )
      );

      const response =
        await authenticatedFetch(
          "/admissions",
          {
            method: "POST",
            body: JSON.stringify(data),
          }
        );

      if (!response.ok) {
        throw new Error(
          await readError(response)
        );
      }

      const result: {
        application: Admission;
      } = await response.json();

      setCreated(result.application);

      setForm({ ...EMPTY_FORM });

      setPage(1);

      setReload((value) => value + 1);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Registration failed."
      );
    } finally {
      setSaving(false);
    }
  }

  // =====================================
  // OPEN APPLICATION DETAILS
  // =====================================

  async function openApplication(
    application: Admission
  ) {
    setActionError("");
    setActionSuccess("");

    setSelected(application);

    setReviewStatus(
      EDITABLE_STATUSES.includes(
        application.status as EditableStatus
      )
        ? application.status as EditableStatus
        : "APPLICATION_SUBMITTED"
    );

    setReviewNotes(
      application.reviewNotes || ""
    );

    // Fetch latest application details
    // before making a decision.

    try {
      const response =
        await authenticatedFetch(
          `/admissions/${application.id}`
        );

      if (!response.ok) {
        throw new Error(
          await readError(response)
        );
      }

      const latest: Admission =
        await response.json();

      setSelected((current) =>
        current?.id === latest.id
          ? latest
          : current
      );

      setReviewStatus(
        EDITABLE_STATUSES.includes(
          latest.status as EditableStatus
        )
          ? latest.status as EditableStatus
          : "APPLICATION_SUBMITTED"
      );

      setReviewNotes(
        latest.reviewNotes || ""
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to refresh application."
      );
    }
  }

  // =====================================
  // UPDATE APPLICATION REVIEW
  // =====================================

  async function sendReview(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selected || actionBusy) return;

    setActionBusy(true);
    setActionError("");
    setActionSuccess("");

    try {
      const response =
        await authenticatedFetch(
          `/admissions/${selected.id}/review`,
          {
            method: "PATCH",

            body: JSON.stringify({
              status: reviewStatus,

              reviewNotes:
                reviewNotes.trim(),
            }),
          }
        );

      if (!response.ok) {
        throw new Error(
          await readError(response)
        );
      }

      const result: {
        application: Admission;
        message?: string;
      } = await response.json();

      setSelected(result.application);

      setActionSuccess(
        result.message ||
        "Application updated."
      );

      setReload((value) => value + 1);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Review failed."
      );
    } finally {
      setActionBusy(false);
    }
  }

  // =====================================
  // APPROVE ADMISSION
  // SUPER ADMIN ONLY
  // =====================================

  async function approve() {
    if (
      !selected ||
      actionBusy ||
      role !== "SUPER_ADMIN"
    ) {
      return;
    }

    if (
      !window.confirm(
        `Approve ${selected.fullName}'s admission and create a Student ID?`
      )
    ) {
      return;
    }

    setActionBusy(true);
    setActionError("");
    setActionSuccess("");

    try {
      const response =
        await authenticatedFetch(
          `/admissions/${selected.id}/approve`,
          {
            method: "POST",
          }
        );

      if (!response.ok) {
        throw new Error(
          await readError(response)
        );
      }

      const result: {
        student: {
          id: string;
          studentId: string;
        };

        message: string;
      } = await response.json();

      setActionSuccess(
        `${result.message} Student ID: ${result.student.studentId}`
      );

      const latestResponse =
        await authenticatedFetch(
          `/admissions/${selected.id}`
        );

      if (latestResponse.ok) {
        setSelected(
          await latestResponse.json() as Admission
        );
      }

      setReload((value) => value + 1);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Approval failed."
      );
    } finally {
      setActionBusy(false);
    }
  }

  // =====================================
  // ACCESS LOADING STATE
  // =====================================

  if (checking) {
    return (
      <main className={styles.center}>
        <p>Verifying admission access...</p>
      </main>
    );
  }

  // =====================================
  // RESTRICTED ACCESS
  // =====================================

  if (!role) {
    return (
      <main className={styles.center}>
        <section className={styles.denied}>
          <h1>Access Restricted</h1>

          <p>
            {authError ||
              "You do not have access to this page."}
          </p>

          <button
            type="button"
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

  const canReview =
    selected &&
    ![
      "APPROVED",
      "ENROLLED",
    ].includes(selected.status);

  // =====================================
  // PAGE RENDER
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

            <h1>Admission Management</h1>

            <p className={styles.subtitle}>
              Register students, manage applications
              and approve admissions.
            </p>
          </div>
        </header>

        {/* PAGE TABS */}

        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Admission management sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "register"}
            className={
              tab === "register"
                ? styles.activeTab
                : ""
            }
            onClick={() => setTab("register")}
          >
            + Student Registration
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === "applications"}
            className={
              tab === "applications"
                ? styles.activeTab
                : ""
            }
            onClick={() =>
              setTab("applications")
            }
          >
            Admission Applications
          </button>
        </div>

        {/* REGISTRATION TAB */}

        {tab === "register" ? (
          <div className={styles.registrationLayout}>
            <section className={styles.card}>
              <div className={styles.sectionHeading}>
                <div>
                  <p className={styles.eyebrow}>
                    NEW APPLICATION
                  </p>

                  <h2>Register a Student</h2>
                </div>

                <span className={styles.smallTag}>
                  Staff-assisted
                </span>
              </div>

              <p className={styles.description}>
                Fill in the information received
                from the student. An application ID
                will be generated automatically.
              </p>

              {/* REGISTRATION SUCCESS */}

              {created && (
                <div
                  className={styles.successBox}
                  role="status"
                >
                  <strong>
                    Application created successfully
                  </strong>

                  <p>
                    Application ID:{" "}
                    <b>{created.applicationId}</b>
                  </p>

                  <p>
                    Status:{" "}
                    {niceStatus(created.status)}
                  </p>

                  <button
                    type="button"
                    className={styles.textButton}
                    onClick={() => {
                      setTab("applications");

                      setSearch(
                        created.applicationId
                      );

                      setPage(1);
                    }}
                  >
                    View application
                  </button>
                </div>
              )}

              {/* REGISTRATION ERROR */}

              {formError && (
                <p
                  role="alert"
                  className={styles.errorBox}
                >
                  {formError}
                </p>
              )}

              {/* REGISTRATION FORM */}

              <form onSubmit={submitRegistration}>
                <h3 className={styles.formGroupTitle}>
                  Personal &amp; Contact Information
                </h3>

                <div className={styles.formGrid}>

                  {/* FULL NAME */}

                  <label className={styles.field}>
                    Full Name <span>*</span>

                    <input
                      value={form.fullName}
                      onChange={(e) =>
                        setField(
                          "fullName",
                          e.target.value
                        )
                      }
                      minLength={2}
                      maxLength={150}
                      required
                      disabled={saving}
                      placeholder="Student full name"
                    />
                  </label>

                  {/* PHONE NUMBER */}

                  <label className={styles.field}>
                    Phone Number <span>*</span>

                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setField(
                          "phone",
                          e.target.value
                        )
                      }
                      pattern="\+?[0-9]{10,15}"
                      required
                      disabled={saving}
                      placeholder="017XXXXXXXX"
                    />
                  </label>

                  {/* EMAIL */}

                  <label className={styles.field}>
                    Email Address

                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setField(
                          "email",
                          e.target.value
                        )
                      }
                      maxLength={180}
                      disabled={saving}
                      placeholder="student@example.com"
                    />
                  </label>

                  {/* ALTERNATE PHONE */}

                  <label className={styles.field}>
                    Alternate Phone

                    <input
                      type="tel"
                      value={form.alternatePhone}
                      onChange={(e) =>
                        setField(
                          "alternatePhone",
                          e.target.value
                        )
                      }
                      pattern="\+?[0-9]{10,15}"
                      disabled={saving}
                      placeholder="Optional"
                    />
                  </label>

                  {/* DATE OF BIRTH */}

                  <label className={styles.field}>
                    Date of Birth

                    <input
                      type="date"
                      value={form.dateOfBirth}
                      onChange={(e) =>
                        setField(
                          "dateOfBirth",
                          e.target.value
                        )
                      }
                      disabled={saving}
                    />
                  </label>

                  {/* GENDER */}

                  <label className={styles.field}>
                    Gender

                    <select
                      value={form.gender}
                      onChange={(e) =>
                        setField(
                          "gender",
                          e.target.value
                        )
                      }
                      disabled={saving}
                    >
                      <option value="">
                        Select gender
                      </option>

                      <option value="Male">
                        Male
                      </option>

                      <option value="Female">
                        Female
                      </option>

                      <option value="Other">
                        Other
                      </option>
                    </select>
                  </label>

                  {/* ADDRESS */}

                  <label
                    className={`${styles.field} ${styles.wide}`}
                  >
                    Present Address

                    <textarea
                      rows={2}
                      maxLength={2000}
                      value={form.address}
                      onChange={(e) =>
                        setField(
                          "address",
                          e.target.value
                        )
                      }
                      disabled={saving}
                      placeholder="Street, area, district"
                    />
                  </label>
                </div>

                {/* EDUCATION INFORMATION */}

                <h3 className={styles.formGroupTitle}>
                  Education &amp; Course Preference
                </h3>

                <div className={styles.formGrid}>

                  {/* EDUCATION LEVEL */}

                  <label className={styles.field}>
                    Education Level

                    <input
                      value={form.educationLevel}
                      maxLength={150}
                      onChange={(e) =>
                        setField(
                          "educationLevel",
                          e.target.value
                        )
                      }
                      disabled={saving}
                      placeholder="HSC / Bachelor / Diploma"
                    />
                  </label>

                  {/* INSTITUTION */}

                  <label className={styles.field}>
                    Institution

                    <input
                      value={form.institution}
                      maxLength={180}
                      onChange={(e) =>
                        setField(
                          "institution",
                          e.target.value
                        )
                      }
                      disabled={saving}
                      placeholder="School, college or university"
                    />
                  </label>

                  {/* PREFERRED COURSE */}

                  <label className={styles.field}>
                    Preferred Course

                    <select
                      value={form.preferredCourse}
                      onChange={(e) =>
                        setField(
                          "preferredCourse",
                          e.target.value
                        )
                      }
                      disabled={saving}
                    >
                      <option value="">
                        Select course
                      </option>

                      {COURSES.map((course) => (
                        <option
                          key={course}
                          value={course}
                        >
                          {course}
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* REFERRAL SOURCE */}

                  <label className={styles.field}>
                    Referral Source

                    <select
                      value={form.referralSource}
                      onChange={(e) =>
                        setField(
                          "referralSource",
                          e.target.value
                        )
                      }
                      disabled={saving}
                    >
                      <option value="">
                        Select source
                      </option>

                      {[
                        "Facebook",
                        "Instagram",
                        "Website",
                        "Google",
                        "Friend / Family",
                        "Walk-in",
                        "Phone Call",
                        "Other",
                      ].map((source) => (
                        <option key={source}>
                          {source}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* FORM ACTIONS */}

                <div className={styles.formActions}>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    disabled={saving}
                    onClick={() =>
                      setForm({ ...EMPTY_FORM })
                    }
                  >
                    Clear Form
                  </button>

                  <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={saving}
                  >
                    {saving
                      ? "Saving Application..."
                      : "Save Registration"}
                  </button>
                </div>
              </form>
            </section>

            {/* REGISTRATION SIDEBAR */}

            <aside className={styles.sideCard}>
              <div className={styles.sideIcon}>
                ✦
              </div>

              <h2>How it works</h2>

              <div className={styles.step}>
                <b>01</b>

                <span>
                  <strong>Register</strong>

                  <small>
                    Admin or authorized staff enters
                    student details.
                  </small>
                </span>
              </div>

              <div className={styles.step}>
                <b>02</b>

                <span>
                  <strong>Review</strong>

                  <small>
                    Review student details and update
                    application status.
                  </small>
                </span>
              </div>

              <div className={styles.step}>
                <b>03</b>

                <span>
                  <strong>Approve</strong>

                  <small>
                    SUPER_ADMIN approval creates a
                    unique Student ID.
                  </small>
                </span>
              </div>

              <p className={styles.sideNote}>
                Student login is not required.
                Applications are stored in the
                existing PostgreSQL database.
              </p>

              <p className={styles.sideNote}>
                Additional education history,
                documents, batches and fees are
                managed in separate student modules.
              </p>
            </aside>
          </div>
        ) : (

          /* APPLICATION DIRECTORY */

          <section className={styles.card}>
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>
                  APPLICATION DIRECTORY
                </p>

                <h2>Admission Applications</h2>
              </div>

              <button
                type="button"
                className={styles.secondaryButton}
                disabled={loading}
                onClick={() =>
                  setReload((value) => value + 1)
                }
              >
                ↻ Refresh
              </button>
            </div>

            {/* SEARCH AND FILTERS */}

            <div className={styles.filters}>
              <label className={styles.field}>
                Search

                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Name, phone or application ID"
                />
              </label>

              <label className={styles.field}>
                Status

                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="ALL">
                    All Statuses
                  </option>

                  {STATUSES.map((status) => (
                    <option
                      key={status}
                      value={status}
                    >
                      {niceStatus(status)}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.field}>
                Channel

                <select
                  value={channelFilter}
                  onChange={(e) => {
                    setChannelFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="ALL">
                    All Channels
                  </option>

                  {[
                    "ONLINE",
                    "OFFLINE",
                    "STAFF_ASSISTED",
                  ].map((channel) => (
                    <option
                      key={channel}
                      value={channel}
                    >
                      {niceStatus(channel)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* APPLICATION LIST ERROR */}

            {listError && (
              <p
                className={styles.errorBox}
                role="alert"
              >
                {listError}
              </p>
            )}

            {/* APPLICATION COUNT */}

            <div className={styles.tableSummary}>
              {loading
                ? "Loading..."
                : `${pagination.total} applications found`}
            </div>

            {/* APPLICATION TABLE */}

            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Application</th>
                    <th>Student</th>
                    <th>Course Preference</th>
                    <th>Channel</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className={styles.empty}
                      >
                        {loading
                          ? "Loading applications..."
                          : "No applications found."}
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <b className={styles.mono}>
                            {item.applicationId}
                          </b>
                        </td>

                        <td>
                          <strong>
                            {item.fullName}
                          </strong>

                          <small
                            className={styles.subline}
                          >
                            {item.phone}
                          </small>
                        </td>

                        <td>
                          {item.preferredCourse || "—"}
                        </td>

                        <td>
                          {niceStatus(item.channel)}
                        </td>

                        <td>
                          <span
                            className={`${
                              styles.status
                            } ${
                              item.status === "APPROVED" ||
                              item.status === "ENROLLED"
                                ? styles.statusApproved
                                : item.status === "REJECTED"
                                  ? styles.statusRejected
                                  : ""
                            }`}
                          >
                            {niceStatus(item.status)}
                          </span>
                        </td>

                        <td>
                          {niceDate(item.createdAt)}
                        </td>

                        <td>
                          <button
                            type="button"
                            className={styles.viewButton}
                            onClick={() =>
                              void openApplication(item)
                            }
                          >
                            View / Review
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
                {Math.max(1, pagination.totalPages)}
              </span>

              <div>
                <button
                  type="button"
                  disabled={loading || page <= 1}
                  onClick={() =>
                    setPage((p) => p - 1)
                  }
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    loading ||
                    page >= pagination.totalPages
                  }
                  onClick={() =>
                    setPage((p) => p + 1)
                  }
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* APPLICATION DETAILS MODAL */}

      {selected && (
        <div
          className={styles.overlay}
          role="presentation"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !actionBusy
            ) {
              setSelected(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-title"
            className={styles.modal}
          >

            {/* MODAL HEADER */}

            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>
                  APPLICATION DETAILS
                </p>

                <h2 id="application-title">
                  {selected.fullName}
                </h2>

                <small className={styles.mono}>
                  {selected.applicationId}
                </small>
              </div>

              <button
                type="button"
                aria-label="Close details"
                className={styles.closeButton}
                disabled={actionBusy}
                onClick={() =>
                  setSelected(null)
                }
              >
                ×
              </button>
            </div>

            {/* MODAL BODY */}

            <div className={styles.modalBody}>
              <div className={styles.detailsGrid}>
                {[
                  [
                    "Status",
                    niceStatus(selected.status),
                  ],
                  [
                    "Phone",
                    selected.phone,
                  ],
                  [
                    "Email",
                    selected.email || "—",
                  ],
                  [
                    "Alternate Phone",
                    selected.alternatePhone || "—",
                  ],
                  [
                    "DOB",
                    selected.dateOfBirth || "—",
                  ],
                  [
                    "Gender",
                    selected.gender || "—",
                  ],
                  [
                    "Address",
                    selected.address || "—",
                  ],
                  [
                    "Education",
                    selected.educationLevel || "—",
                  ],
                  [
                    "Institution",
                    selected.institution || "—",
                  ],
                  [
                    "Preferred Course",
                    selected.preferredCourse || "—",
                  ],
                  [
                    "Referral",
                    selected.referralSource || "—",
                  ],
                  [
                    "Created",
                    niceDate(selected.createdAt),
                  ],
                  [
                    "Submitted",
                    niceDate(selected.submittedAt),
                  ],
                  [
                    "Approved",
                    niceDate(selected.approvedAt),
                  ],
                  [
                    "Student ID",
                    selected.student?.studentId ||
                      "Not created yet",
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className={styles.detail}
                  >
                    <small>{label}</small>

                    <strong>{value}</strong>
                  </div>
                ))}
              </div>

              {/* PREVIOUS REVIEW NOTES */}

              {selected.reviewNotes && (
                <div className={styles.previousNotes}>
                  <strong>Review Notes</strong>

                  <p>{selected.reviewNotes}</p>
                </div>
              )}

              {/* REVIEW APPLICATION */}

              {canReview && (
                <form
                  className={styles.reviewForm}
                  onSubmit={sendReview}
                >
                  <h3>Update Application Status</h3>

                  <label className={styles.field}>
                    Next Status

                    <select
                      value={reviewStatus}
                      onChange={(e) =>
                        setReviewStatus(
                          e.target.value as EditableStatus
                        )
                      }
                      disabled={actionBusy}
                    >
                      {EDITABLE_STATUSES
                        .filter(
                          (status) =>
                            selected.status !== "REJECTED" ||
                            status === "REJECTED"
                        )
                        .map((status) => (
                          <option
                            key={status}
                            value={status}
                          >
                            {niceStatus(status)}
                          </option>
                        ))}
                    </select>
                  </label>

                  <label className={styles.field}>
                    Review Notes

                    <textarea
                      rows={3}
                      maxLength={3000}
                      value={reviewNotes}
                      onChange={(e) =>
                        setReviewNotes(e.target.value)
                      }
                      disabled={actionBusy}
                      placeholder="Application notes, missing documents, review details..."
                    />
                  </label>

                  <button
                    className={styles.primaryButton}
                    type="submit"
                    disabled={actionBusy}
                  >
                    {actionBusy
                      ? "Saving..."
                      : "Save Review"}
                  </button>
                </form>
              )}

              {/* SUPER ADMIN APPROVAL */}

              {selected.status ===
                "APPLICATION_SUBMITTED" &&
                role === "SUPER_ADMIN" && (
                  <div className={styles.approvalPanel}>
                    <h3>Approve Admission</h3>

                    <p>
                      This creates the Student Profile
                      and permanent Student ID.
                      Matching phone/email profiles
                      will block approval for manual
                      verification.
                    </p>

                    <button
                      className={styles.approveButton}
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void approve()}
                    >
                      {actionBusy
                        ? "Processing..."
                        : "Approve & Create Student ID"}
                    </button>
                  </div>
                )}

              {/* ACTION ERROR */}

              {actionError && (
                <p
                  role="alert"
                  className={styles.errorBox}
                >
                  {actionError}
                </p>
              )}

              {/* ACTION SUCCESS */}

              {actionSuccess && (
                <p
                  role="status"
                  className={styles.successBox}
                >
                  {actionSuccess}
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
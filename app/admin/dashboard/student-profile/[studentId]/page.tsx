"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import Link from "next/link";

import { useParams } from "next/navigation";

import {
  authenticatedFetch,
  readApiError,
} from "../../../lib/admin-auth";

import { useAdmin } from "../../admin-context";

import type {
  CompleteStudentProfile,
  FinanceSummary,
  StudentInformation,
} from "../profile-types";

import styles from "./profile-details.module.css";

// =====================================
// CONFIGURATION
// =====================================

const SEARCH_PAGE =
  "/admin/dashboard/student-profile";

const SECTIONS = [
  { id: "personal", title: "Personal Information" },
  { id: "admission", title: "Admission" },
  { id: "education", title: "Education" },
  { id: "documents", title: "Documents" },
  { id: "enrollments", title: "Courses & Batches" },
  { id: "attendance", title: "Attendance" },
  { id: "academic", title: "Academic Results" },
  { id: "final-exams", title: "Final Examination" },
  { id: "finance", title: "Finance" },
  { id: "certificates", title: "Certificates" },
  { id: "employment", title: "Employment" },
  { id: "business", title: "Business & Support" },
  { id: "follow-ups", title: "Follow-ups" },
  { id: "timeline", title: "Activity Timeline" },
];

// =====================================
// FORMATTING HELPERS
// =====================================

function displayValue(
  value: string | number | null | undefined
): string {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return "—";
  }

  return String(value);
}

function formatLabel(
  value: string | null | undefined
): string {
  if (!value) return "—";

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function formatDate(
  value: string | null | undefined,
  includeTime = false
): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",

    timeZone: "Asia/Dhaka",

    ...(includeTime
      ? {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }
      : {}),
  }).format(date);
}

function formatMoney(
  value: string | number | null | undefined,
  currency = "BDT"
): string {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "—";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "—";
  }

  const formatted = new Intl.NumberFormat(
    "en-BD",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  ).format(amount);

  return currency === "BDT"
    ? `৳${formatted}`
    : `${currency} ${formatted}`;
}

function formatPercentage(
  value: number | null | undefined
): string {
  return value == null ||
    !Number.isFinite(value)
    ? "—"
    : `${value}%`;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function formatCareerStatus(status: string) {
  const labels: Record<string, string> = {
    EMPLOYED: "Employed",

    BUSINESS_OWNER: "Business Owner",

    EMPLOYED_AND_BUSINESS_OWNER:
      "Employed & Business Owner",

    NO_ACTIVE_CAREER_RECORD:
      "No Active Career Record",

    NO_CAREER_RECORD:
      "No Career Record",
  };

  return labels[status] ?? formatLabel(status);
}

// =====================================
// STATUS BADGE
// =====================================

function StatusBadge({
  value,
}: {
  value: string | null | undefined;
}) {
  const status = value?.toUpperCase() ?? "";

  const positive = [
    "ACTIVE",
    "APPROVED",
    "COMPLETED",
    "PASSED",
    "PRESENT",
    "ISSUED",
    "WORKING",
    "PAID",
    "POSTED",
    "VERIFIED",
  ];

  const negative = [
    "FAILED",
    "ABSENT",
    "REVOKED",
    "REJECTED",
    "CANCELLED",
    "TERMINATED",
    "UNPAID",
    "OVERDUE",
  ];

  const warning = [
    "PENDING",
    "LATE",
    "ON_HOLD",
    "PARTIAL",
    "REQUESTED",
    "IN_PROGRESS",
    "HIGH",
    "URGENT",
  ];

  const className = positive.includes(status)
    ? styles.statusSuccess
    : negative.includes(status)
      ? styles.statusDanger
      : warning.includes(status)
        ? styles.statusWarning
        : styles.statusNeutral;

  return (
    <span
      className={`${styles.statusBadge} ${className}`}
    >
      {formatLabel(value)}
    </span>
  );
}

// =====================================
// REUSABLE REPORT COMPONENTS
// =====================================

function ReportSection({
  id,
  number,
  title,
  description,
  children,
}: {
  id: string;
  number: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={styles.reportSection}
      aria-labelledby={`${id}-heading`}
    >
      <div className={styles.sectionHeader}>
        <span className={styles.sectionNumber}>
          {number}
        </span>

        <div>
          <h2 id={`${id}-heading`}>
            {title}
          </h2>

          {description && (
            <p>{description}</p>
          )}
        </div>
      </div>

      <div className={styles.sectionBody}>
        {children}
      </div>
    </section>
  );
}

function Field({
  label,
  value,
  wide = false,
}: {
  label: string;
  value: ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className={`${styles.field} ${
        wide ? styles.fieldWide : ""
      }`}
    >
      <dt>{label}</dt>

      <dd>
        {value === null ||
        value === undefined ||
        value === ""
          ? "—"
          : value}
      </dd>
    </div>
  );
}

function Fields({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <dl className={styles.fieldGrid}>
      {children}
    </dl>
  );
}

function EmptyState({
  message,
}: {
  message: string;
}) {
  return (
    <div className={styles.emptyState}>
      <span aria-hidden="true">—</span>

      <p>{message}</p>
    </div>
  );
}

function Metric({
  label,
  value,
  description,
}: {
  label: string;
  value: ReactNode;
  description?: string;
}) {
  return (
    <div className={styles.metric}>
      <span>{label}</span>

      <strong>{value}</strong>

      {description && (
        <small>{description}</small>
      )}
    </div>
  );
}

function RecordCard({
  title,
  subtitle,
  status,
  children,
}: {
  title: string;
  subtitle?: string;
  status?: string;
  children: ReactNode;
}) {
  return (
    <article className={styles.recordCard}>
      <div className={styles.recordHeader}>
        <div>
          <h3>{title}</h3>

          {subtitle && <p>{subtitle}</p>}
        </div>

        {status && (
          <StatusBadge value={status} />
        )}
      </div>

      <div className={styles.recordBody}>
        {children}
      </div>
    </article>
  );
}

function ReportTable({
  headers,
  children,
}: {
  headers: string[];
  children: ReactNode;
}) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.reportTable}>
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th
                key={`${header}-${index}`}
                scope="col"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

// =====================================
// STUDENT PROFILE AVATAR
// =====================================

function ProfileAvatar({
  student,
}: {
  student: StudentInformation;
}) {
  const [failed, setFailed] =
    useState(false);

  const photo =
    student.photo &&
    student.photo.startsWith("/") &&
    !student.photo.startsWith("//") &&
    !student.photo.includes("\\")
      ? student.photo
      : null;

  return (
    <div className={styles.profileAvatar}>
      {photo && !failed ? (
        <img
          src={photo}
          alt={`${student.fullName} profile`}
          onError={() => setFailed(true)}
        />
      ) : (
        <span>
          {getInitials(student.fullName)}
        </span>
      )}
    </div>
  );
}

// =====================================
// FINANCE SUMMARY COMPONENT
// =====================================

function FinancialSummary({
  summary,
}: {
  summary: FinanceSummary;
}) {
  return (
    <div className={styles.financeSummary}>
      <Metric
        label="Course Fee"
        value={formatMoney(summary.courseFee)}
      />

      <Metric
        label="Discount"
        value={formatMoney(
          summary.discountAmount
        )}
      />

      <Metric
        label="Net Payable"
        value={formatMoney(
          summary.netPayable
        )}
      />

      <Metric
        label="Total Paid"
        value={formatMoney(summary.totalPaid)}
      />

      <Metric
        label="Total Refunded"
        value={formatMoney(
          summary.totalRefunded
        )}
      />

      <Metric
        label="Net Paid"
        value={formatMoney(summary.netPaid)}
      />

      <Metric
        label="Outstanding Due"
        value={formatMoney(
          summary.outstandingDue
        )}
      />

      <Metric
        label="Credit Balance"
        value={formatMoney(
          summary.creditBalance
        )}
      />
    </div>
  );
}

// =====================================
// SAFE ACTIVITY METADATA
// =====================================

function ActivityDetails({
  metadata,
}: {
  metadata: Record<string, unknown> | null;
}) {
  if (!metadata) return null;

  const allowedKeys = [
    "title",
    "courseName",
    "companyName",
    "designation",
    "businessName",
    "businessType",
    "supportType",
    "followUpType",
    "status",
    "previousStatus",
    "newStatus",
    "from",
    "to",
    "source",
    "reason",
    "outcome",
    "priority",
    "channel",
    "qualification",
    "changedFields",
    "scheduledOn",
    "completedOn",
    "issuedOn",
    "joiningDate",
    "leavingDate",
    "nextFollowUpOn",
  ];

  const fields = allowedKeys.flatMap((key) => {
    const value = metadata[key];

    if (
      typeof value === "string" &&
      value.trim()
    ) {
      return [[key, value] as const];
    }

    if (
      Array.isArray(value) &&
      value.every(
        (item) => typeof item === "string"
      ) &&
      value.length > 0
    ) {
      return [
        [key, value.join(", ")] as const,
      ];
    }

    return [];
  });

  if (fields.length === 0) return null;

  return (
    <div className={styles.activityDetails}>
      {fields.map(([key, value]) => (
        <div key={key}>
          <span>
            {formatLabel(
              key.replace(
                /([a-z])([A-Z])/g,
                "$1 $2"
              )
            )}
            :
          </span>

          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}

// =====================================
// COMPLETE STUDENT PROFILE PAGE
// =====================================

export default function StudentProfileDetailsPage() {
  const admin = useAdmin();

  const params = useParams<{
    studentId: string;
  }>();

  const studentId = params.studentId;

  const canAccess =
    admin.role === "SUPER_ADMIN" ||
    admin.role === "ADMIN";

  const [profile, setProfile] =
    useState<CompleteStudentProfile | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [reload, setReload] =
    useState(0);

  // =====================================
  // FETCH COMPLETE PROFILE
  // =====================================

  useEffect(() => {
    if (!canAccess || !studentId) {
      return;
    }

    const controller =
      new AbortController();

    let active = true;

    async function loadProfile() {
      setLoading(true);
      setError("");
      setProfile(null);

      try {
        const response =
          await authenticatedFetch(
            `/student-profile/${encodeURIComponent(
              studentId
            )}`,
            {
              method: "GET",
              signal: controller.signal,
            }
          );

        if (!response.ok) {
          throw new Error(
            await readApiError(response)
          );
        }

        const result =
          (await response.json()) as
            CompleteStudentProfile;

        if (
          !result.student ||
          result.student.id !== studentId ||
          !result.summary ||
          !Array.isArray(result.admissions) ||
          !Array.isArray(result.educations) ||
          !Array.isArray(result.documents) ||
          !Array.isArray(result.enrollments) ||
          !Array.isArray(result.activities) ||
          !Array.isArray(result.finalExaminations) ||
          !result.attendance ||
          !result.academic ||
          !result.finance ||
          !result.certificates ||
          !result.employment ||
          !result.businesses ||
          !result.followUps
        ) {
          throw new Error(
            "Invalid student profile response."
          );
        }

        if (
          !active ||
          controller.signal.aborted
        ) {
          return;
        }

        setProfile(result);
      } catch (error) {
        if (
          !active ||
          controller.signal.aborted
        ) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load student profile."
        );
      } finally {
        if (
          active &&
          !controller.signal.aborted
        ) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    studentId,
    canAccess,
    reload,
  ]);

  // =====================================
  // ACCESS RESTRICTION
  // =====================================

  if (!canAccess) {
    return (
      <main className={styles.page}>
        <div
          className={styles.errorBox}
          role="alert"
        >
          You do not have permission to
          access this student profile.
        </div>
      </main>
    );
  }

  // =====================================
  // LOADING STATE
  // =====================================

  if (
    loading ||
    (profile &&
      profile.student.id !== studentId)
  ) {
    return (
      <main className={styles.page}>
        <div
          className={styles.loadingState}
          role="status"
        >
          <span
            className={styles.spinner}
            aria-hidden="true"
          />

          <h2>Loading Student Profile</h2>

          <p>
            Retrieving the complete
            student record...
          </p>
        </div>
      </main>
    );
  }

  // =====================================
  // ERROR STATE
  // =====================================

  if (error || !profile) {
    return (
      <main className={styles.page}>
        <div
          className={styles.errorBox}
          role="alert"
        >
          <h2>Unable to Load Profile</h2>

          <p>
            {error ||
              "Student profile is unavailable."}
          </p>

          <div className={styles.errorActions}>
            <Link
              href={SEARCH_PAGE}
              className={styles.secondaryButton}
            >
              Back to Search
            </Link>

            <button
              type="button"
              className={styles.primaryButton}
              onClick={() =>
                setReload((value) => value + 1)
              }
            >
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

  const {
    student,
    summary,
    admissions,
    educations,
    documents,
    enrollments,
    attendance,
    academic,
    finalExaminations,
    finance,
    certificates,
    employment,
    businesses,
    followUps,
    activities,
  } = profile;

  // =====================================
  // PRINT / SAVE AS PDF
  // =====================================

  function printProfile() {
    window.print();
  }

  // =====================================
  // COMPLETE REPORT INTERFACE
  // =====================================

  return (
    <main className={styles.page}>
      {/* =================================
          PAGE TOOLBAR
      ================================= */}

      <div className={styles.toolbar}>
        <Link
          href={SEARCH_PAGE}
          className={styles.backButton}
        >
          <span aria-hidden="true">←</span>
          Back to Student Search
        </Link>

        <div className={styles.toolbarActions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() =>
              setReload((value) => value + 1)
            }
          >
            Refresh Profile
          </button>

          <button
            type="button"
            className={styles.primaryButton}
            onClick={printProfile}
          >
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* =================================
          COMPLETE REPORT
      ================================= */}

      <div
        id="student-profile-report"
        className={styles.report}
      >
        {/* ===============================
            BRANDED REPORT HEADER
        =============================== */}

        <header className={styles.profileHeader}>
          <div className={styles.brandRow}>
            <div className={styles.brandIdentity}>
              <div className={styles.brandLogo}>
                <img
                  src="/logos/skyhub_logo.webp"
                  alt="SkyHub Aviation Academy"
                />
              </div>

              <div>
                <h2>
                  SkyHub Aviation Academy
                </h2>

                <p>
                  COMPREHENSIVE STUDENT RECORD
                </p>
              </div>
            </div>

            <div className={styles.reportMeta}>
              <span>Generated On</span>

              <strong>
                {formatDate(
                  profile.generatedAt,
                  true
                )}
              </strong>

              <small>Confidential Record</small>
            </div>
          </div>

          <div className={styles.profileIdentity}>
            <ProfileAvatar
              key={`${student.id}-${student.photo}`}
              student={student}
            />

            <div className={styles.identityContent}>
              <span className={styles.profileEyebrow}>
                STUDENT 360° PROFILE
              </span>

              <h1>{student.fullName}</h1>

              <p>{student.studentId}</p>

              <div className={styles.identityBadges}>
                <StatusBadge
                  value={
                    student.isActive
                      ? "ACTIVE"
                      : "INACTIVE"
                  }
                />

                <span className={styles.careerBadge}>
                  {formatCareerStatus(
                    summary.careerStatus
                  )}
                </span>
              </div>
            </div>

            <div className={styles.identityContact}>
              <div>
                <span>Phone Number</span>

                <strong>
                  {displayValue(student.phone)}
                </strong>
              </div>

              <div>
                <span>Email Address</span>

                <strong>
                  {displayValue(student.email)}
                </strong>
              </div>

              <div>
                <span>Student Since</span>

                <strong>
                  {formatDate(
                    student.createdAt
                  )}
                </strong>
              </div>
            </div>
          </div>
        </header>

        {/* ===============================
            PROFILE SUMMARY
        =============================== */}

        <section
          className={styles.summaryGrid}
          aria-label="Student summary"
        >
          <Metric
            label="Total Enrollments"
            value={summary.totalEnrollments}
            description={`${summary.activeEnrollments} active`}
          />

          <Metric
            label="Completed Courses"
            value={summary.completedEnrollments}
            description={`${summary.passedCourses} passed`}
          />

          <Metric
            label="Attendance Rate"
            value={formatPercentage(
              summary.attendancePercentage
            )}
            description={`${summary.totalMarkedClasses} marked classes`}
          />

          <Metric
            label="Assessment Percentage"
            value={formatPercentage(
              summary.academicPercentage
            )}
            description="Includes recorded retake results"
          />

          <Metric
            label="Outstanding Due"
            value={
              summary.totalFeeAccounts === 0
                ? "Not Configured"
                : formatMoney(
                    summary.outstandingDue
                  )
            }
            description={
              summary.unconfiguredFeeAccounts > 0
                ? `${summary.unconfiguredFeeAccounts} unconfigured enrollment(s)`
                : "Configured fee accounts"
            }
          />

          <Metric
            label="Issued Certificates"
            value={summary.issuedCertificates}
            description={`${summary.certificateEligibleCourses} eligible`}
          />

          <Metric
            label="Active Employment"
            value={summary.activeEmployments}
            description={`${summary.totalEmploymentRecords} total records`}
          />

          <Metric
            label="Active Businesses"
            value={summary.activeBusinesses}
            description={`${summary.pendingFollowUps} pending follow-ups`}
          />
        </section>

        {/* ===============================
            SECTION NAVIGATION
        =============================== */}

        <nav
          className={styles.sectionNavigation}
          aria-label="Profile sections"
        >
          {SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
            >
              {section.title}
            </a>
          ))}
        </nav>

        {/* ===============================
            01. PERSONAL INFORMATION
        =============================== */}

        <ReportSection
          id="personal"
          number="01"
          title="Personal Information"
          description="Student identity, contact and guardian details"
        >
          <Fields>
            <Field
              label="Full Name"
              value={student.fullName}
            />

            <Field
              label="Student ID"
              value={student.studentId}
            />

            <Field
              label="Date of Birth"
              value={formatDate(
                student.dateOfBirth
              )}
            />

            <Field
              label="Gender"
              value={student.gender}
            />

            <Field
              label="Phone Number"
              value={student.phone}
            />

            <Field
              label="Alternate Phone"
              value={student.alternatePhone}
            />

            <Field
              label="Email Address"
              value={student.email}
            />

            <Field
              label="Profile Status"
              value={
                <StatusBadge
                  value={
                    student.isActive
                      ? "ACTIVE"
                      : "INACTIVE"
                  }
                />
              }
            />

            <Field
              label="Present Address"
              value={student.presentAddress}
              wide
            />

            <Field
              label="Permanent Address"
              value={student.permanentAddress}
              wide
            />

            <Field
              label="Guardian Name"
              value={student.guardianName}
            />

            <Field
              label="Guardian Phone"
              value={student.guardianPhone}
            />

            <Field
              label="Emergency Contact"
              value={student.emergencyContact}
            />

            <Field
              label="Profile Created"
              value={formatDate(
                student.createdAt,
                true
              )}
            />

            <Field
              label="Last Updated"
              value={formatDate(
                student.updatedAt,
                true
              )}
            />
          </Fields>
        </ReportSection>

        {/* ===============================
            02. ADMISSION INFORMATION
        =============================== */}

        <ReportSection
          id="admission"
          number="02"
          title="Admission Information"
          description={`${admissions.length} admission application(s)`}
        >
          {admissions.length === 0 ? (
            <EmptyState message="No admission records found." />
          ) : (
            <div className={styles.recordList}>
              {admissions.map((item) => (
                <RecordCard
                  key={item.id}
                  title={item.applicationId}
                  subtitle={
                    item.preferredCourse ||
                    "Admission Application"
                  }
                  status={item.status}
                >
                  <Fields>
                    <Field
                      label="Applicant Name"
                      value={item.fullName}
                    />

                    <Field
                      label="Application ID"
                      value={item.applicationId}
                    />

                    <Field
                      label="Phone"
                      value={item.phone}
                    />

                    <Field
                      label="Alternate Phone"
                      value={item.alternatePhone}
                    />

                    <Field
                      label="Email"
                      value={item.email}
                    />

                    <Field
                      label="Date of Birth"
                      value={formatDate(
                        item.dateOfBirth
                      )}
                    />

                    <Field
                      label="Gender"
                      value={item.gender}
                    />

                    <Field
                      label="Admission Channel"
                      value={formatLabel(
                        item.channel
                      )}
                    />

                    <Field
                      label="Preferred Course"
                      value={item.preferredCourse}
                    />

                    <Field
                      label="Referral Source"
                      value={item.referralSource}
                    />

                    <Field
                      label="Education Level"
                      value={item.educationLevel}
                    />

                    <Field
                      label="Institution"
                      value={item.institution}
                    />

                    <Field
                      label="Application Created"
                      value={formatDate(
                        item.createdAt,
                        true
                      )}
                    />

                    <Field
                      label="Submitted On"
                      value={formatDate(
                        item.submittedAt,
                        true
                      )}
                    />

                    <Field
                      label="Approved On"
                      value={formatDate(
                        item.approvedAt,
                        true
                      )}
                    />

                    <Field
                      label="Address at Admission"
                      value={item.address}
                      wide
                    />

                    <Field
                      label="Review Notes"
                      value={item.reviewNotes}
                      wide
                    />
                  </Fields>
                </RecordCard>
              ))}
            </div>
          )}
        </ReportSection>

        {/* ===============================
            03. EDUCATIONAL BACKGROUND
        =============================== */}

        <ReportSection
          id="education"
          number="03"
          title="Educational Background"
          description="Previous academic qualifications"
        >
          {educations.length === 0 ? (
            <EmptyState message="No educational records have been added." />
          ) : (
            <div className={styles.recordList}>
              {educations.map((item) => (
                <RecordCard
                  key={item.id}
                  title={item.qualification}
                  subtitle={
                    item.institution ||
                    "Education Record"
                  }
                >
                  <Fields>
                    <Field
                      label="Qualification"
                      value={item.qualification}
                    />

                    <Field
                      label="Institution"
                      value={item.institution}
                    />

                    <Field
                      label="Board / University"
                      value={item.boardOrUniversity}
                    />

                    <Field
                      label="Subject / Group"
                      value={item.subjectOrGroup}
                    />

                    <Field
                      label="Passing Year"
                      value={item.passingYear}
                    />

                    <Field
                      label="Result"
                      value={item.result}
                    />
                  </Fields>
                </RecordCard>
              ))}
            </div>
          )}
        </ReportSection>

        {/* ===============================
            04. STUDENT DOCUMENTS
        =============================== */}

        <ReportSection
          id="documents"
          number="04"
          title="Submitted Documents"
          description={`${documents.length} document(s) on record`}
        >
          {documents.length === 0 ? (
            <EmptyState message="No documents have been submitted." />
          ) : (
            <ReportTable
              headers={[
                "Document",
                "File Name",
                "Status",
                "Submitted On",
              ]}
            >
              {documents.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.title ||
                      formatLabel(
                        item.documentType
                      )}
                  </td>

                  <td>
                    {item.originalName ||
                      item.fileName ||
                      "—"}
                  </td>

                  <td>
                    <StatusBadge
                      value={item.status}
                    />
                  </td>

                  <td>
                    {formatDate(item.createdAt)}
                  </td>
                </tr>
              ))}
            </ReportTable>
          )}

          <p className={styles.sectionNote}>
            Private documents can be accessed
            through the existing Student
            Management module.
          </p>
        </ReportSection>

        {/* ===============================
            05. COURSES & BATCHES
        =============================== */}

        <ReportSection
          id="enrollments"
          number="05"
          title="Course & Batch Information"
          description={`${enrollments.length} course enrollment(s)`}
        >
          {enrollments.length === 0 ? (
            <EmptyState message="No course enrollments found." />
          ) : (
            <div className={styles.recordList}>
              {enrollments.map((item) => (
                <RecordCard
                  key={item.id}
                  title={item.course.name}
                  subtitle={`${item.course.code} · ${item.batch.batchCode}`}
                  status={item.status}
                >
                  <Fields>
                    <Field
                      label="Course Name"
                      value={item.course.name}
                    />

                    <Field
                      label="Course Code"
                      value={item.course.code}
                    />

                    <Field
                      label="Batch Code"
                      value={item.batch.batchCode}
                    />

                    <Field
                      label="Batch Title"
                      value={item.batch.title}
                    />

                    <Field
                      label="Course Duration"
                      value={item.course.duration}
                    />

                    <Field
                      label="Class Schedule"
                      value={item.batch.schedule}
                    />

                    <Field
                      label="Enrollment Date"
                      value={formatDate(
                        item.enrolledOn
                      )}
                    />

                    <Field
                      label="Completion Date"
                      value={formatDate(
                        item.completedOn
                      )}
                    />

                    <Field
                      label="Batch Start Date"
                      value={formatDate(
                        item.batch.startDate
                      )}
                    />

                    <Field
                      label="Batch End Date"
                      value={formatDate(
                        item.batch.endDate
                      )}
                    />

                    <Field
                      label="Batch Status"
                      value={
                        <StatusBadge
                          value={item.batch.status}
                        />
                      }
                    />

                    <Field
                      label="Fee at Enrollment"
                      value={formatMoney(
                        item.feeAtEnrollment
                      )}
                    />

                    <Field
                      label="Enrollment Notes"
                      value={item.notes}
                      wide
                    />
                  </Fields>

                  <h4 className={styles.subheading}>
                    Enrollment History
                  </h4>

                  {item.history.length === 0 ? (
                    <EmptyState message="No enrollment history available." />
                  ) : (
                    <ReportTable
                      headers={[
                        "Action",
                        "Details",
                        "Recorded On",
                      ]}
                    >
                      {item.history.map(
                        (event) => (
                          <tr key={event.id}>
                            <td>
                              {formatLabel(
                                event.action
                              )}
                            </td>

                            <td>
                              <ActivityDetails
                                metadata={
                                  event.details
                                }
                              />
                            </td>

                            <td>
                              {formatDate(
                                event.createdAt,
                                true
                              )}
                            </td>
                          </tr>
                        )
                      )}
                    </ReportTable>
                  )}
                </RecordCard>
              ))}
            </div>
          )}
        </ReportSection>

        {/* ===============================
            06. ATTENDANCE REPORT
        =============================== */}

        <ReportSection
          id="attendance"
          number="06"
          title="Attendance Report"
          description="Complete recorded class attendance"
        >
          <div className={styles.metricGrid}>
            <Metric
              label="Marked Classes"
              value={
                attendance.summary.totalMarked
              }
            />

            <Metric
              label="Present"
              value={attendance.summary.present}
            />

            <Metric
              label="Absent"
              value={attendance.summary.absent}
            />

            <Metric
              label="Late"
              value={attendance.summary.late}
            />

            <Metric
              label="Excused"
              value={attendance.summary.excused}
            />

            <Metric
              label="Attendance Rate"
              value={formatPercentage(
                attendance.summary
                  .attendancePercentage
              )}
            />
          </div>

          {attendance.summary
            .attendancePercentage !== null && (
            <div className={styles.progressPanel}>
              <div className={styles.progressHeading}>
                <strong>
                  Overall Attendance
                </strong>

                <span>
                  {formatPercentage(
                    attendance.summary
                      .attendancePercentage
                  )}
                </span>
              </div>

              <div
                className={styles.progressTrack}
                role="progressbar"
                aria-label="Attendance percentage"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={
                  attendance.summary
                    .attendancePercentage
                }
              >
                <div
                  className={styles.progressFill}
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(
                        100,
                        attendance.summary
                          .attendancePercentage
                      )
                    )}%`,
                  }}
                />
              </div>
            </div>
          )}

          <p className={styles.sectionNote}>
            Present and late records count
            as attendance. Excused and
            unmarked classes are excluded
            from the percentage.
          </p>

          {attendance.history.length === 0 ? (
            <EmptyState message="No attendance records found." />
          ) : (
            <ReportTable
              headers={[
                "Date",
                "Course / Batch",
                "Class Topic",
                "Time",
                "Attendance",
                "Remarks",
              ]}
            >
              {attendance.history.map(
                (item) => (
                  <tr key={item.id}>
                    <td>
                      {formatDate(
                        item.session.sessionDate
                      )}
                    </td>

                    <td>
                      <strong>
                        {item.course.name}
                      </strong>

                      <small>
                        {item.batch.batchCode}
                      </small>
                    </td>

                    <td>
                      {item.session.topic}
                    </td>

                    <td>
                      {displayValue(
                        item.session.startTime
                      )}
                      {" – "}
                      {displayValue(
                        item.session.endTime
                      )}
                    </td>

                    <td>
                      <StatusBadge
                        value={
                          item.attendanceStatus
                        }
                      />
                    </td>

                    <td>
                      {displayValue(
                        item.remarks
                      )}
                    </td>
                  </tr>
                )
              )}
            </ReportTable>
          )}
        </ReportSection>

        {/* ===============================
            07. ACADEMIC RESULTS
        =============================== */}

        <ReportSection
          id="academic"
          number="07"
          title="Academic Assessment Results"
          description="Recorded published and closed assessments"
        >
          <div className={styles.metricGrid}>
            <Metric
              label="Graded"
              value={academic.summary.graded}
            />

            <Metric
              label="Passed Assessments"
              value={academic.summary.passed}
            />

            <Metric
              label="Failed Assessments"
              value={academic.summary.failed}
            />

            <Metric
              label="Absent"
              value={academic.summary.absent}
            />

            <Metric
              label="Excused"
              value={academic.summary.excused}
            />

            <Metric
              label="Assessment Percentage"
              value={formatPercentage(
                academic.summary.percentage
              )}
            />
          </div>

          <p className={styles.sectionNote}>
            Overall marks:{" "}
            {academic.summary.totalMarks}
            {" / "}
            {academic.summary.totalMaxMarks}.
            This summary includes recorded
            retake results and is not the
            latest final examination result.
          </p>

          {academic.history.length === 0 ? (
            <EmptyState message="No academic assessment results found." />
          ) : (
            <ReportTable
              headers={[
                "Assessment",
                "Course / Batch",
                "Exam Date",
                "Marks",
                "Pass Marks",
                "Percentage",
                "Result",
                "Feedback",
              ]}
            >
              {academic.history.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>
                      {item.assessment.title}
                    </strong>

                    <small>
                      {formatLabel(
                        item.assessment.type
                      )}
                      {" · "}
                      {formatLabel(
                        item.assessment.status
                      )}
                    </small>
                  </td>

                  <td>
                    {item.course.name}

                    <small>
                      {item.batch.batchCode}
                    </small>
                  </td>

                  <td>
                    {formatDate(
                      item.assessment
                        .assessmentDate
                    )}
                  </td>

                  <td>
                    {item.marksObtained === null
                      ? "—"
                      : `${item.marksObtained}/${item.maxMarks}`}
                  </td>

                  <td>{item.passMarks}</td>

                  <td>
                    {formatPercentage(
                      item.percentage
                    )}
                  </td>

                  <td>
                    <StatusBadge
                      value={
                        item.passed === null
                          ? item.status
                          : item.passed
                            ? "PASSED"
                            : "FAILED"
                      }
                    />
                  </td>

                  <td>
                    {displayValue(
                      item.feedback
                    )}
                  </td>
                </tr>
              ))}
            </ReportTable>
          )}
        </ReportSection>

        {/* ===============================
            08. FINAL EXAMINATION
        =============================== */}

        <ReportSection
          id="final-exams"
          number="08"
          title="Final Examination & Retake History"
          description="Finalized course results and all examination attempts"
        >
          <div className={styles.metricGrid}>
            <Metric
              label="Passed Courses"
              value={summary.passedCourses}
            />

            <Metric
              label="Failed Courses"
              value={summary.failedCourses}
            />

            <Metric
              label="Not Evaluated"
              value={summary.notEvaluatedCourses}
            />
          </div>

          {finalExaminations.length === 0 ? (
            <EmptyState message="No course examination records found." />
          ) : (
            <div className={styles.recordList}>
              {finalExaminations.map((item) => (
                <RecordCard
                  key={item.enrollmentId}
                  title={item.course.name}
                  subtitle={item.batch.batchCode}
                  status={item.finalResultStatus}
                >
                  <Fields>
                    <Field
                      label="Course Status"
                      value={
                        <StatusBadge
                          value={
                            item.enrollmentStatus
                          }
                        />
                      }
                    />

                    <Field
                      label="Completion Date"
                      value={formatDate(
                        item.completedOn
                      )}
                    />

                    <Field
                      label="Total Exam Attempts"
                      value={item.totalAttempts}
                    />

                    <Field
                      label="Latest Final Marks"
                      value={
                        item.currentResult
                          ? `${item.currentResult.marksObtained}/${item.currentResult.maxMarks}`
                          : "Not Evaluated"
                      }
                    />

                    <Field
                      label="Latest Final Result"
                      value={
                        <StatusBadge
                          value={
                            item.finalResultStatus
                          }
                        />
                      }
                    />

                    <Field
                      label="Certificate Eligibility"
                      value={
                        item.certificate
                          ? formatLabel(
                              item.certificate
                                .status
                            )
                          : item.certificateEligible
                            ? "Eligible"
                            : "Not Eligible"
                      }
                    />
                  </Fields>

                  <h4 className={styles.subheading}>
                    Examination Attempts
                  </h4>

                  {item.examinationHistory
                    .length === 0 ? (
                    <EmptyState message="No finalized examination attempts." />
                  ) : (
                    <ReportTable
                      headers={[
                        "Attempt",
                        "Examination",
                        "Date",
                        "Marks",
                        "Pass Marks",
                        "Result",
                        "Feedback",
                      ]}
                    >
                      {item.examinationHistory.map(
                        (attempt) => (
                          <tr key={attempt.id}>
                            <td>
                              #{attempt.attemptNumber}
                            </td>

                            <td>
                              {attempt
                                .assessmentResult
                                ?.assessment
                                ?.title ||
                                "Final Examination"}
                            </td>

                            <td>
                              {formatDate(
                                attempt.examDate
                              )}
                            </td>

                            <td>
                              {attempt.marksObtained}
                              /
                              {attempt.maxMarks}
                            </td>

                            <td>
                              {attempt.passMarks}
                            </td>

                            <td>
                              <StatusBadge
                                value={
                                  attempt.status
                                }
                              />
                            </td>

                            <td>
                              {displayValue(
                                attempt.feedback
                              )}
                            </td>
                          </tr>
                        )
                      )}
                    </ReportTable>
                  )}
                </RecordCard>
              ))}
            </div>
          )}
        </ReportSection>

        {/* ===============================
            09. FINANCIAL STATEMENT
        =============================== */}

        <ReportSection
          id="finance"
          number="09"
          title="Financial Statement"
          description="Course fees, payments, refunds and account balances"
        >
          {finance.configuredAccounts > 0 ? (
            <FinancialSummary
              summary={finance.summary}
            />
          ) : (
            <EmptyState message="No fee accounts have been configured." />
          )}

          {summary.unconfiguredFeeAccounts > 0 && (
            <div className={styles.warningBox}>
              {summary.unconfiguredFeeAccounts}
              {" "}enrollment(s) do not have
              a configured fee account.
              A zero balance does not mean
              those courses are fully paid.
            </div>
          )}

          <div className={styles.recordList}>
            {finance.enrollments.map((item) => {
              const account = item.feeAccount;

              return (
                <RecordCard
                  key={item.enrollmentId}
                  title={item.course.name}
                  subtitle={item.batch.batchCode}
                  status={
                    account?.summary
                      .paymentStatus ||
                    "NOT_CONFIGURED"
                  }
                >
                  {!account ? (
                    <EmptyState message="Fee account not configured for this enrollment." />
                  ) : (
                    <>
                      <FinancialSummary
                        summary={account.summary}
                      />

                      <Fields>
                        <Field
                          label="Payment Due Date"
                          value={formatDate(
                            account.dueDate
                          )}
                        />

                        <Field
                          label="Payment Status"
                          value={
                            <StatusBadge
                              value={
                                account.summary
                                  .paymentStatus
                              }
                            />
                          }
                        />

                        <Field
                          label="Account Remarks"
                          value={account.remarks}
                          wide
                        />
                      </Fields>

                      <h4 className={styles.subheading}>
                        Transaction History
                      </h4>

                      {account.transactions
                        .length === 0 ? (
                        <EmptyState message="No financial transactions recorded." />
                      ) : (
                        <ReportTable
                          headers={[
                            "Date",
                            "Type",
                            "Amount",
                            "Method",
                            "Reference",
                            "Status",
                            "Remarks",
                          ]}
                        >
                          {account.transactions.map(
                            (transaction) => (
                              <tr
                                key={transaction.id}
                              >
                                <td>
                                  {formatDate(
                                    transaction
                                      .transactionDate
                                  )}
                                </td>

                                <td>
                                  {formatLabel(
                                    transaction.type
                                  )}
                                </td>

                                <td>
                                  {formatMoney(
                                    transaction.amount
                                  )}
                                </td>

                                <td>
                                  {formatLabel(
                                    transaction.method
                                  )}
                                </td>

                                <td>
                                  {displayValue(
                                    transaction
                                      .referenceNumber
                                  )}
                                </td>

                                <td>
                                  <StatusBadge
                                    value={
                                      transaction
                                        .status
                                    }
                                  />
                                </td>

                                <td>
                                  {displayValue(
                                    transaction
                                      .remarks
                                  )}

                                  {transaction
                                    .voidReason && (
                                    <small>
                                      Void reason:{" "}
                                      {
                                        transaction
                                          .voidReason
                                      }
                                    </small>
                                  )}
                                </td>
                              </tr>
                            )
                          )}
                        </ReportTable>
                      )}
                    </>
                  )}
                </RecordCard>
              );
            })}
          </div>
        </ReportSection>

        {/* ===============================
            10. CERTIFICATES
        =============================== */}

        <ReportSection
          id="certificates"
          number="10"
          title="Certificate Information"
          description="Issued and revoked certificate records"
        >
          <div className={styles.metricGrid}>
            <Metric
              label="Total Certificates"
              value={
                certificates.totalCertificates
              }
            />

            <Metric
              label="Issued"
              value={
                certificates.issuedCertificates
              }
            />

            <Metric
              label="Revoked"
              value={
                certificates.revokedCertificates
              }
            />

            <Metric
              label="Eligible Courses"
              value={
                summary.certificateEligibleCourses
              }
            />
          </div>

          {certificates.certificates
            .length === 0 ? (
            <EmptyState message="No certificate records found." />
          ) : (
            <div className={styles.recordList}>
              {certificates.certificates.map(
                (item) => (
                  <RecordCard
                    key={item.id}
                    title={item.courseName}
                    subtitle={item.batchCode}
                    status={item.status}
                  >
                    <Fields>
                      <Field
                        label="Certificate Number"
                        value={
                          item.certificateNumber
                        }
                        wide
                      />

                      <Field
                        label="Student Name"
                        value={item.studentName}
                      />

                      <Field
                        label="Course Name"
                        value={item.courseName}
                      />

                      <Field
                        label="Course Completion"
                        value={formatDate(
                          item.courseCompletedOn
                        )}
                      />

                      <Field
                        label="Issued On"
                        value={formatDate(
                          item.issuedOn
                        )}
                      />

                      <Field
                        label="Certificate Status"
                        value={
                          <StatusBadge
                            value={item.status}
                          />
                        }
                      />

                      <Field
                        label="Revoked On"
                        value={formatDate(
                          item.revokedAt,
                          true
                        )}
                      />

                      <Field
                        label="Revocation Reason"
                        value={
                          item.revocationReason
                        }
                        wide
                      />

                      <Field
                        label="Notes"
                        value={item.notes}
                        wide
                      />
                    </Fields>
                  </RecordCard>
                )
              )}
            </div>
          )}
        </ReportSection>

        {/* ===============================
            11. EMPLOYMENT HISTORY
        =============================== */}

        <ReportSection
          id="employment"
          number="11"
          title="Employment & Career History"
          description="Current and previous employment records"
        >
          <div className={styles.metricGrid}>
            <Metric
              label="Total Employments"
              value={
                employment.totalEmployments
              }
            />

            <Metric
              label="Current Employments"
              value={
                employment.activeEmployments
              }
            />

            <Metric
              label="Previous Employments"
              value={
                employment.endedEmployments
              }
            />

            <Metric
              label="Academy Placements"
              value={
                employment.academyPlacementCount
              }
            />

            <Metric
              label="Academy Referrals"
              value={
                employment.academyReferralCount
              }
            />
          </div>

          {employment.history.length === 0 ? (
            <EmptyState message="No employment records found." />
          ) : (
            <div className={styles.recordList}>
              {employment.history.map((item) => (
                <RecordCard
                  key={item.id}
                  title={item.companyName}
                  subtitle={item.designation}
                  status={item.status}
                >
                  <Fields>
                    <Field
                      label="Company Name"
                      value={item.companyName}
                    />

                    <Field
                      label="Designation"
                      value={item.designation}
                    />

                    <Field
                      label="Department"
                      value={item.department}
                    />

                    <Field
                      label="Office Location"
                      value={item.officeLocation}
                    />

                    <Field
                      label="Employment Type"
                      value={formatLabel(
                        item.employmentType
                      )}
                    />

                    <Field
                      label="Employment Source"
                      value={formatLabel(
                        item.source
                      )}
                    />

                    <Field
                      label="Joining Date"
                      value={formatDate(
                        item.joiningDate
                      )}
                    />

                    <Field
                      label="Leaving Date"
                      value={formatDate(
                        item.leavingDate
                      )}
                    />

                    <Field
                      label="Monthly Salary"
                      value={formatMoney(
                        item.monthlySalary,
                        item.salaryCurrency
                      )}
                    />

                    <Field
                      label="Contact Person"
                      value={item.contactPerson}
                    />

                    <Field
                      label="Contact Phone"
                      value={item.contactPhone}
                    />

                    <Field
                      label="Leaving Reason"
                      value={item.leavingReason}
                      wide
                    />

                    <Field
                      label="Notes"
                      value={item.notes}
                      wide
                    />
                  </Fields>
                </RecordCard>
              ))}
            </div>
          )}
        </ReportSection>

        {/* ===============================
            12. BUSINESS & SUPPORT
        =============================== */}

        <ReportSection
          id="business"
          number="12"
          title="Business & Academy Support"
          description="Student entrepreneurship and business support records"
        >
          <div className={styles.metricGrid}>
            <Metric
              label="Total Businesses"
              value={businesses.totalBusinesses}
            />

            <Metric
              label="Active Businesses"
              value={businesses.activeBusinesses}
            />

            <Metric
              label="Planning"
              value={businesses.planningBusinesses}
            />

            <Metric
              label="On Hold"
              value={businesses.onHoldBusinesses}
            />

            <Metric
              label="Closed"
              value={businesses.closedBusinesses}
            />

            <Metric
              label="Support Records"
              value={businesses.totalSupportRecords}
            />
          </div>

          {businesses.businesses.length === 0 ? (
            <EmptyState message="No business records found." />
          ) : (
            <div className={styles.recordList}>
              {businesses.businesses.map(
                (item) => (
                  <RecordCard
                    key={item.id}
                    title={item.businessName}
                    subtitle={formatLabel(
                      item.businessType
                    )}
                    status={item.status}
                  >
                    <Fields>
                      <Field
                        label="Business Name"
                        value={item.businessName}
                      />

                      <Field
                        label="Business Type"
                        value={formatLabel(
                          item.businessType
                        )}
                      />

                      <Field
                        label="Business Source"
                        value={formatLabel(
                          item.source
                        )}
                      />

                      <Field
                        label="Started On"
                        value={formatDate(
                          item.startedOn
                        )}
                      />

                      <Field
                        label="Closed On"
                        value={formatDate(
                          item.closedOn
                        )}
                      />

                      <Field
                        label="Business Phone"
                        value={item.businessPhone}
                      />

                      <Field
                        label="Business Email"
                        value={item.businessEmail}
                      />

                      <Field
                        label="Trade License"
                        value={
                          item.tradeLicenseNumber
                        }
                      />

                      <Field
                        label="Civil Aviation Registration"
                        value={
                          item.civilAviationRegistration
                        }
                      />

                      <Field
                        label="IATA Number"
                        value={item.iataNumber}
                      />

                      <Field
                        label="Website"
                        value={item.website}
                      />

                      <Field
                        label="Facebook Page"
                        value={item.facebookPage}
                      />

                      <Field
                        label="Office Address"
                        value={item.officeAddress}
                        wide
                      />

                      <Field
                        label="Closure Reason"
                        value={item.closureReason}
                        wide
                      />

                      <Field
                        label="Business Notes"
                        value={item.notes}
                        wide
                      />
                    </Fields>

                    <h4 className={styles.subheading}>
                      Academy Business Support
                    </h4>

                    {item.supports.length === 0 ? (
                      <EmptyState message="No business support records found." />
                    ) : (
                      <div className={styles.supportList}>
                        {item.supports.map(
                          (support) => (
                            <div
                              key={support.id}
                              className={
                                styles.supportCard
                              }
                            >
                              <div className={styles.supportHeader}>
                                <strong>
                                  {support.title}
                                </strong>

                                <StatusBadge
                                  value={
                                    support.status
                                  }
                                />
                              </div>

                              <Fields>
                                <Field
                                  label="Support Type"
                                  value={formatLabel(
                                    support.supportType
                                  )}
                                />

                                <Field
                                  label="Requested On"
                                  value={formatDate(
                                    support.requestedOn
                                  )}
                                />

                                <Field
                                  label="Completed On"
                                  value={formatDate(
                                    support.completedOn
                                  )}
                                />

                                <Field
                                  label="Description"
                                  value={
                                    support.description
                                  }
                                  wide
                                />

                                <Field
                                  label="Outcome"
                                  value={
                                    support.outcome
                                  }
                                  wide
                                />

                                <Field
                                  label="Notes"
                                  value={
                                    support.notes
                                  }
                                  wide
                                />
                              </Fields>
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </RecordCard>
                )
              )}
            </div>
          )}
        </ReportSection>

        {/* ===============================
            13. STUDENT FOLLOW-UPS
        =============================== */}

        <ReportSection
          id="follow-ups"
          number="13"
          title="Student Follow-up History"
          description="Communication, scheduled actions and follow-up outcomes"
        >
          <div className={styles.metricGrid}>
            <Metric
              label="Total Follow-ups"
              value={followUps.totalFollowUps}
            />

            <Metric
              label="Pending"
              value={followUps.pendingFollowUps}
            />

            <Metric
              label="Completed"
              value={followUps.completedFollowUps}
            />

            <Metric
              label="Overdue"
              value={followUps.overdueFollowUps}
            />

            <Metric
              label="Due Today"
              value={followUps.todayFollowUps}
            />

            <Metric
              label="Cancelled"
              value={followUps.cancelledFollowUps}
            />
          </div>

          {followUps.nextPendingFollowUp && (
            <div className={styles.nextFollowUp}>
              <div>
                <span>Next Pending Follow-up</span>

                <strong>
                  {
                    followUps.nextPendingFollowUp
                      .title
                  }
                </strong>
              </div>

              <div>
                <strong>
                  {formatDate(
                    followUps.nextPendingFollowUp
                      .scheduledOn
                  )}
                </strong>

                <StatusBadge
                  value={
                    followUps.nextPendingFollowUp
                      .priority
                  }
                />
              </div>
            </div>
          )}

          {followUps.history.length === 0 ? (
            <EmptyState message="No follow-up records found." />
          ) : (
            <div className={styles.recordList}>
              {followUps.history.map((item) => (
                <RecordCard
                  key={item.id}
                  title={item.title}
                  subtitle={formatLabel(
                    item.followUpType
                  )}
                  status={item.status}
                >
                  <Fields>
                    <Field
                      label="Follow-up Type"
                      value={formatLabel(
                        item.followUpType
                      )}
                    />

                    <Field
                      label="Communication Channel"
                      value={formatLabel(
                        item.channel
                      )}
                    />

                    <Field
                      label="Priority"
                      value={
                        <StatusBadge
                          value={item.priority}
                        />
                      }
                    />

                    <Field
                      label="Scheduled On"
                      value={formatDate(
                        item.scheduledOn
                      )}
                    />

                    <Field
                      label="Contacted At"
                      value={formatDate(
                        item.contactedAt,
                        true
                      )}
                    />

                    <Field
                      label="Outcome"
                      value={formatLabel(
                        item.outcome
                      )}
                    />

                    <Field
                      label="Next Follow-up"
                      value={formatDate(
                        item.nextFollowUpOn
                      )}
                    />

                    <Field
                      label="Completed At"
                      value={formatDate(
                        item.completedAt,
                        true
                      )}
                    />

                    <Field
                      label="Schedule Status"
                      value={
                        item.isOverdue
                          ? "Overdue"
                          : item.isDueToday
                            ? "Due Today"
                            : formatLabel(
                                item.status
                              )
                      }
                    />

                    <Field
                      label="Cancellation Reason"
                      value={
                        item.cancellationReason
                      }
                      wide
                    />

                    <Field
                      label="Communication Notes"
                      value={item.notes}
                      wide
                    />
                  </Fields>
                </RecordCard>
              ))}
            </div>
          )}
        </ReportSection>

        {/* ===============================
            14. STUDENT ACTIVITY TIMELINE
        =============================== */}

        <ReportSection
          id="timeline"
          number="14"
          title="Student Activity Timeline"
          description={`${activities.length} recorded student activities`}
        >
          {activities.length === 0 ? (
            <EmptyState message="No student activity records found." />
          ) : (
            <ol className={styles.timeline}>
              {activities.map((item) => (
                <li
                  key={item.id}
                  className={styles.timelineItem}
                >
                  <span
                    className={styles.timelineDot}
                    aria-hidden="true"
                  />

                  <div className={styles.timelineContent}>
                    <div className={styles.timelineHeader}>
                      <div>
                        <h3>
                          {formatLabel(
                            item.activityType
                          )}
                        </h3>

                        <p>
                          {item.description}
                        </p>
                      </div>

                      <time
                        dateTime={item.createdAt}
                      >
                        {formatDate(
                          item.createdAt,
                          true
                        )}
                      </time>
                    </div>

                    <ActivityDetails
                      metadata={item.metadata}
                    />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </ReportSection>

        {/* ===============================
            REPORT FOOTER
        =============================== */}

        <footer className={styles.reportFooter}>
          <div>
            <strong>
              SkyHub Aviation Academy
            </strong>

            <p>
              Student Information Management System
            </p>
          </div>

          <div>
            <p>
              Generated:{" "}
              {formatDate(
                profile.generatedAt,
                true
              )}
            </p>

            <small>
              Confidential — Authorized Use Only
            </small>
          </div>
        </footer>
      </div>
    </main>
  );
}
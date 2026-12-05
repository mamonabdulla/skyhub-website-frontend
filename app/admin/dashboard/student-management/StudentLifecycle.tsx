
"use client";

import {
  useEffect,
  useState,
  useRef,
} from "react";

import {
  authenticatedFetch as apiRequest,
  readApiError as readError,
} from "../../lib/admin-auth";

import styles from "./student-management.module.css";

import StudentEmployment from "./StudentEmployment";
import StudentBusiness from "./StudentBusiness";
import StudentFollowUp from "./StudentFollowUp";

// =====================================
// TYPES
// =====================================

type LifecycleSummary = {
  totalEnrollments: number;
  activeEnrollments: number;
  completedEnrollments: number;
  passedCourses: number;
  failedCourses: number;
  notEvaluatedCourses: number;
  certificateEligibleCourses: number;
  issuedCertificates: number;
  totalEmploymentRecords: number;
  activeEmployments: number;
  totalBusinesses: number;
  activeBusinesses: number;
  pendingFollowUps: number;
  overdueFollowUps: number;
  careerStatus: string;
};

type Certificate = {
  id: string;
  certificateNumber: string;
  courseName: string;
  batchCode: string;
  issuedOn: string;
  status: string;
  revokedAt: string | null;
  revocationReason: string | null;
};

type FinalResult = {
  id: string;
  attemptNumber: number;
  maxMarks: number;
  passMarks: number;
  marksObtained: number;
  status: string;
  examDate: string | null;
  feedback: string | null;
};

type AcademicRecord = {
  enrollmentId: string;
  enrollmentStatus: string;
  completedOn: string | null;

  course: {
    id: string;
    name: string;
    code: string;
  };

  batch: {
    id: string;
    batchCode: string;
  };

  finalResultStatus: string;
  totalAttempts: number;
  currentResult: FinalResult | null;
  examinationHistory: FinalResult[];
  certificateEligible: boolean;
  certificate: Certificate | null;
};

type Employment = {
  id: string;
  companyName: string;
  designation: string;
  department: string | null;
  employmentType: string;
  source: string;
  joiningDate: string;
  leavingDate: string | null;
  status: string;
  monthlySalary: string | null;
  salaryCurrency: string;
  leavingReason: string | null;
  notes: string | null;
};

type BusinessSupport = {
  id: string;
  supportType: string;
  title: string;
  status: string;
  requestedOn: string;
  completedOn: string | null;
  outcome: string | null;
};

type Business = {
  id: string;
  businessName: string;
  businessType: string;
  source: string;
  status: string;
  startedOn: string | null;
  closedOn: string | null;
  closureReason: string | null;
  officeAddress: string | null;
  supports: BusinessSupport[];
};

type FollowUp = {
  id: string;
  title: string;
  followUpType: string;
  channel: string | null;
  priority: string;
  status: string;
  scheduledOn: string;
  completedAt: string | null;
  outcome: string | null;
  notes: string | null;
  nextFollowUpOn: string | null;
  cancellationReason: string | null;
  isOverdue: boolean;
  isDueToday: boolean;
};

type LifecycleProfile = {
  summary: LifecycleSummary;

  academics: AcademicRecord[];

  certificates: {
    totalCertificates: number;
    issuedCertificates: number;
    revokedCertificates: number;
    certificates: Certificate[];
  };

  employment: {
    totalEmployments: number;
    activeEmployments: number;
    endedEmployments: number;
    currentEmployments: Employment[];
    previousEmployments: Employment[];
    history: Employment[];
  };

  businesses: {
    totalBusinesses: number;
    activeBusinesses: number;
    totalSupportRecords: number;
    businesses: Business[];
  };

  followUps: {
    totalFollowUps: number;
    pendingFollowUps: number;
    completedFollowUps: number;
    cancelledFollowUps: number;
    overdueFollowUps: number;
    todayFollowUps: number;
    upcomingFollowUps: number;
    history: FollowUp[];
  };
};

type LifecycleTab =
  | "overview"
  | "academics"
  | "certificates"
  | "employment"
  | "business"
  | "followUps";

type Props = {
  studentId: string;
};

// =====================================
// HELPERS
// =====================================

function friendly(value?: string | null) {
  if (!value) return "—";

  const labels: Record<string, string> = {
    EMPLOYED_AND_BUSINESS_OWNER:
      "Employed & Business Owner",

    NO_ACTIVE_CAREER_RECORD:
      "No Active Career Record",

    NO_CAREER_RECORD:
      "No Career Record",

    GDS_SUB_ID: "GDS Sub ID",
    PHONE_CALL: "Phone Call",
    SELF_MANAGED: "Self Managed",
    ACADEMY_PLACEMENT: "Academy Placement",
    ACADEMY_REFERRAL: "Academy Referral",
    ACADEMY_SUPPORTED: "Academy Supported",
  };

  return (
    labels[value] ??
    value
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      )
  );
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


// =====================================
// REUSABLE UI
// =====================================

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const positive = [
    "ACTIVE",
    "WORKING",
    "ISSUED",
    "PASSED",
    "COMPLETED",
  ];

  const negative = [
    "FAILED",
    "REVOKED",
    "RESIGNED",
    "TERMINATED",
    "CLOSED",
    "CANCELLED",
    "OVERDUE",
  ];

  const className = positive.includes(status)
    ? styles.activeBadge
    : negative.includes(status)
      ? styles.inactiveBadge
      : styles.statusTag;

  return (
    <span className={className}>
      {friendly(status)}
    </span>
  );
}

function EmptyState({
  message,
}: {
  message: string;
}) {
  return (
    <div className={styles.lifecycleEmpty}>
      {message}
    </div>
  );
}

// =====================================
// STUDENT LIFECYCLE COMPONENT
// =====================================

export default function StudentLifecycle({
  studentId,
}: Props) {
  const [data, setData] =
    useState<LifecycleProfile | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [reload, setReload] =
    useState(0);

  const [tab, setTab] =
  useState<LifecycleTab>("overview");

const [actionBusy, setActionBusy] =
  useState(false);

const [actionError, setActionError] =
  useState("");

const [actionMessage, setActionMessage] =
  useState("");

const [certificateAction, setCertificateAction] =
  useState<{
    type: "issue" | "revoke";
    id: string;
    courseName: string;
  } | null>(null);

const [certificateNotes, setCertificateNotes] =
  useState("");

const [revocationReason, setRevocationReason] =
  useState("");

const certificateFormRef =
  useRef<HTMLElement | null>(null);

useEffect(() => {
  if (!certificateAction) return;

  certificateFormRef.current?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}, [certificateAction]);

  // =====================================
  // LOAD LIFECYCLE PROFILE
  // =====================================

  useEffect(() => {
    let active = true;

    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError("");
      setData(null);

      try {
        const response = await apiRequest(
          `/student-lifecycle/students/${studentId}/profile`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            await readError(response)
          );
        }

        const result =
          (await response.json()) as LifecycleProfile;

        if (active) {
          setData(result);
        }
      } catch (error) {
        if (!active) return;

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load student lifecycle."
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
      controller.abort();
    };
  }, [studentId, reload]);

  // =====================================
// CERTIFICATE MANAGEMENT ACTIONS
// =====================================

function openIssueCertificate(
  record: AcademicRecord
) {
  if (
    actionBusy ||
    !record.certificateEligible
  ) {
    return;
  }

  setActionError("");
  setActionMessage("");
  setCertificateNotes("");
  setRevocationReason("");

  setCertificateAction({
    type: "issue",
    id: record.enrollmentId,
    courseName: record.course.name,
  });
}

function openRevokeCertificate(
  certificate: Certificate
) {
  if (
    actionBusy ||
    certificate.status !== "ISSUED"
  ) {
    return;
  }

  setActionError("");
  setActionMessage("");
  setCertificateNotes("");
  setRevocationReason("");

  setCertificateAction({
    type: "revoke",
    id: certificate.id,
    courseName: certificate.courseName,
  });
}

function cancelCertificateAction() {
  if (actionBusy) return;

  setCertificateAction(null);
  setCertificateNotes("");
  setRevocationReason("");
  setActionError("");
}

async function submitCertificateAction() {
  if (!certificateAction || actionBusy) {
    return;
  }

  const isIssue =
    certificateAction.type === "issue";

  if (
    !isIssue &&
    revocationReason.trim().length < 3
  ) {
    setActionError(
      "Revocation reason must contain at least 3 characters."
    );

    return;
  }

  const confirmed = window.confirm(
    isIssue
      ? `Issue certificate for ${certificateAction.courseName}?`
      : `Revoke certificate for ${certificateAction.courseName}? This action cannot be undone.`
  );

  if (!confirmed) return;

  setActionBusy(true);
  setActionError("");
  setActionMessage("");

  try {
    const path = isIssue
      ? "/student-lifecycle/certificates/issue"
      : `/student-lifecycle/certificates/${certificateAction.id}/revoke`;

    const payload = isIssue
      ? {
          enrollmentId: certificateAction.id,
          notes:
            certificateNotes.trim() ||
            undefined,
        }
      : {
          reason: revocationReason.trim(),
        };

    const response = await apiRequest(
      path,
      {
        method: isIssue ? "POST" : "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      throw new Error(
        await readError(response)
      );
    }

    setActionMessage(
      isIssue
        ? "Certificate issued successfully."
        : "Certificate revoked successfully."
    );

    setCertificateAction(null);
    setCertificateNotes("");
    setRevocationReason("");

    setReload((value) => value + 1);
  } catch (error) {
    setActionError(
      error instanceof Error
        ? error.message
        : "Certificate action failed."
    );
  } finally {
    setActionBusy(false);
  }
}

  // =====================================
  // LOADING & ERROR STATES
  // =====================================

  if (loading) {
    return (
      <p className={styles.muted}>
        Loading student lifecycle...
      </p>
    );
  }

  if (error || !data) {
    return (
      <div>
        <p
          className={styles.error}
          role="alert"
        >
          {error || "Lifecycle profile unavailable."}
        </p>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() =>
            setReload((value) => value + 1)
          }
        >
          Try Again
        </button>
      </div>
    );
  }

  const summary = data.summary;

  const tabs: {
    id: LifecycleTab;
    label: string;
  }[] = [
    {
      id: "overview",
      label: "Overview",
    },
    {
      id: "academics",
      label: "Final Results",
    },
    {
      id: "certificates",
      label: "Certificates",
    },
    {
      id: "employment",
      label: "Employment",
    },
    {
      id: "business",
      label: "Business & Support",
    },
    {
      id: "followUps",
      label: "Follow-ups",
    },
  ];

  const metrics = [
    {
      label: "Total Enrollments",
      value: summary.totalEnrollments,
    },
    {
      label: "Completed Courses",
      value: summary.completedEnrollments,
    },
    {
      label: "Passed Courses",
      value: summary.passedCourses,
    },
    {
      label: "Failed Courses",
      value: summary.failedCourses,
    },
    {
      label: "Not Evaluated",
      value: summary.notEvaluatedCourses,
    },
    {
      label: "Certificate Eligible",
      value: summary.certificateEligibleCourses,
    },
    {
      label: "Issued Certificates",
      value: summary.issuedCertificates,
    },
    {
      label: "Employment Records",
      value: summary.totalEmploymentRecords,
    },
    {
      label: "Active Employment",
      value: summary.activeEmployments,
    },
    {
      label: "Active Businesses",
      value: summary.activeBusinesses,
    },
    {
      label: "Pending Follow-ups",
      value: summary.pendingFollowUps,
    },
    {
      label: "Overdue Follow-ups",
      value: summary.overdueFollowUps,
    },
  ];

  return (
    <section className={styles.lifecycle}>

      {/* HEADER */}

      <div className={styles.sectionHeader}>
        <div>
          <p className={styles.eyebrow}>
            STUDENT JOURNEY
          </p>

          <h3>Student Lifecycle</h3>
        </div>

        <button
  type="button"
  className={styles.secondaryButton}
  disabled={actionBusy}
  onClick={() =>
    setReload((value) => value + 1)
  }
>
  ↻ Refresh
</button>
      </div>

      {/* CAREER STATUS */}

      <div className={styles.lifecycleCareer}>
        <small>Current Career Status</small>

        <strong>
          {friendly(summary.careerStatus)}
        </strong>
      </div>

      {/* LIFECYCLE TABS */}

      <nav
        className={styles.lifecycleTabs}
        aria-label="Student lifecycle sections"
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={tab === item.id}
            className={
              tab === item.id
                ? styles.lifecycleSelectedTab
                : ""
            }
            disabled={actionBusy}
onClick={() => {
  setTab(item.id);
  setActionError("");
  setActionMessage("");
  setCertificateAction(null);
  setCertificateNotes("");
  setRevocationReason("");
}}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* OVERVIEW */}

      {tab === "overview" && (
        <>
          <h3>Lifecycle Summary</h3>

          <div className={styles.lifecycleGrid}>
            {metrics.map((metric) => (
              <div
                className={styles.lifecycleMetric}
                key={metric.label}
              >
                <small>{metric.label}</small>

                <strong>{metric.value}</strong>
              </div>
            ))}
          </div>
        </>
      )}

      {/* FINAL EXAMINATION HISTORY */}

      {tab === "academics" && (
        <>
          <h3>Final Examination History</h3>

          {data.academics.length === 0 && (
            <EmptyState
              message="No academic records found."
            />
          )}

          {data.academics.map((record) => (
            <article
              className={styles.lifecycleCard}
              key={record.enrollmentId}
            >
              <div className={styles.lifecycleCardHeader}>
                <div>
                  <h4>{record.course.name}</h4>

                  <small>
                    Batch: {record.batch.batchCode}
                  </small>
                </div>

                <StatusBadge
                  status={record.finalResultStatus}
                />
              </div>

              <div className={styles.lifecycleDetails}>
                <span>
                  Enrollment:{" "}
                  {friendly(record.enrollmentStatus)}
                </span>

                <span>
                  Completed:{" "}
                  {formatDate(record.completedOn)}
                </span>

                <span>
                  Total Attempts:{" "}
                  {record.totalAttempts}
                </span>

                <span>
                  Certificate:{" "}
                  {record.certificate
                    ? friendly(record.certificate.status)
                    : record.certificateEligible
                      ? "Eligible"
                      : "Not Eligible"}
                </span>
              </div>

              {record.examinationHistory.length === 0 && (
                <EmptyState
                  message="Final examination has not been evaluated."
                />
              )}

              {record.examinationHistory.map((result) => (
                <div
                  className={styles.lifecycleSubcard}
                  key={result.id}
                >
                  <div className={styles.lifecycleCardHeader}>
                    <div>
                      <strong>
                        Attempt {result.attemptNumber}
                      </strong>

                      <small>
                        {formatDate(result.examDate)}
                      </small>
                    </div>

                    <StatusBadge
                      status={result.status}
                    />
                  </div>

                  <div className={styles.lifecycleDetails}>
                    <span>
                      Marks: {result.marksObtained}
                      {" / "}
                      {result.maxMarks}
                    </span>

                    <span>
                      Pass Marks: {result.passMarks}
                    </span>

                    <span>
                      Percentage:{" "}
                      {result.maxMarks > 0
                        ? (
                            (result.marksObtained /
                              result.maxMarks) *
                            100
                          ).toFixed(2)
                        : "0.00"}
                      %
                    </span>
                  </div>

                  {result.feedback && (
                    <p className={styles.muted}>
                      Feedback: {result.feedback}
                    </p>
                  )}
                </div>
              ))}
            </article>
          ))}
        </>
      )}


{/* CERTIFICATES */}

{tab === "certificates" && (
  <>
    <h3>Certificate Management</h3>

    {/* ACTION MESSAGES */}

    {actionMessage && (
      <p
        className={styles.success}
        role="status"
      >
        {actionMessage}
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

    {/* CERTIFICATE SUMMARY */}

    <div className={styles.lifecycleGrid}>
      <div className={styles.lifecycleMetric}>
        <small>Total Certificates</small>

        <strong>
          {data.certificates.totalCertificates}
        </strong>
      </div>

      <div className={styles.lifecycleMetric}>
        <small>Issued Certificates</small>

        <strong>
          {data.certificates.issuedCertificates}
        </strong>
      </div>

      <div className={styles.lifecycleMetric}>
        <small>Revoked Certificates</small>

        <strong>
          {data.certificates.revokedCertificates}
        </strong>
      </div>
    </div>

    {/* CERTIFICATE ACTION FORM */}

    {certificateAction && (
  <article
    ref={certificateFormRef}
    className={styles.lifecycleCard}
    style={{ scrollMarginTop: 16 }}
  >
        <div className={styles.lifecycleCardHeader}>
          <div>
            <h4>
              {certificateAction.type === "issue"
                ? "Issue Certificate"
                : "Revoke Certificate"}
            </h4>

            <small>
              {certificateAction.courseName}
            </small>
          </div>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();

            void submitCertificateAction();
          }}
        >
          {certificateAction.type === "issue" ? (
            <>
              <p className={styles.notice}>
                The certificate number and issue date
                will be generated automatically.
                Please verify the student and course
                information before issuing.
              </p>

              <label className={styles.field}>
                Certificate Notes (Optional)

                <textarea
                  rows={4}
                  value={certificateNotes}
                  disabled={actionBusy}
                  onChange={(event) =>
                    setCertificateNotes(
                      event.target.value
                    )
                  }
                  placeholder="Enter any additional certificate notes..."
                />
              </label>
            </>
          ) : (
            <>
              <p className={styles.error}>
                Warning: Revoking a certificate is
                permanent. The original certificate
                record will remain in the student's
                history, but a new certificate cannot
                be issued for the same enrollment.
              </p>

              <label className={styles.field}>
                Revocation Reason *

                <textarea
                  rows={4}
                  required
                  minLength={3}
                  value={revocationReason}
                  disabled={actionBusy}
                  onChange={(event) =>
                    setRevocationReason(
                      event.target.value
                    )
                  }
                  placeholder="Explain why this certificate is being revoked..."
                />
              </label>
            </>
          )}

          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.secondaryButton}
              disabled={actionBusy}
              onClick={cancelCertificateAction}
            >
              Cancel
            </button>

            <button
              type="submit"
              className={styles.primaryButton}
              disabled={
                actionBusy ||
                (
                  certificateAction.type === "revoke" &&
                  revocationReason.trim().length < 3
                )
              }
            >
              {actionBusy
                ? "Processing..."
                : certificateAction.type === "issue"
                  ? "Confirm Certificate Issue"
                  : "Confirm Revocation"}
            </button>
          </div>
        </form>
      </article>
    )}

    {/* EXISTING CERTIFICATES */}

    <h3>Certificate Records</h3>

    {data.certificates.certificates.length === 0 && (
      <EmptyState
        message="No certificate records found."
      />
    )}

    {data.certificates.certificates.map(
      (certificate) => (
        <article
          className={styles.lifecycleCard}
          key={certificate.id}
        >
          <div className={styles.lifecycleCardHeader}>
            <div>
              <h4>
                {certificate.courseName}
              </h4>

              <small>
                Batch: {certificate.batchCode}
              </small>
            </div>

            <StatusBadge
              status={certificate.status}
            />
          </div>

          <p className={styles.lifecycleNumber}>
            {certificate.certificateNumber}
          </p>

          <div className={styles.lifecycleDetails}>
            <span>
              Issued:{" "}
              {formatDate(certificate.issuedOn)}
            </span>

            {certificate.revokedAt && (
              <span>
                Revoked:{" "}
                {formatDate(certificate.revokedAt)}
              </span>
            )}
          </div>

          {certificate.revocationReason && (
            <p className={styles.error}>
              Revocation Reason:{" "}
              {certificate.revocationReason}
            </p>
          )}

          {/* CERTIFICATE ACTIONS */}

          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.secondaryButton}
              disabled={actionBusy}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    certificate.certificateNumber
                  );

                  setActionError("");

                  setActionMessage(
                    "Certificate number copied successfully."
                  );
                } catch {
                  setActionMessage("");

                  setActionError(
                    "Unable to copy certificate number."
                  );
                }
              }}
            >
              Copy Certificate Number
            </button>

            {certificate.status === "ISSUED" && (
              <div className={styles.itemActions}>
                <button
                  type="button"
                  className={styles.dangerButton}
                  disabled={
                    actionBusy ||
                    certificateAction !== null
                  }
                  onClick={() =>
                    openRevokeCertificate(certificate)
                  }
                >
                  Revoke Certificate
                </button>
              </div>
            )}
          </div>
        </article>
      )
    )}

    {/* CERTIFICATE ELIGIBILITY */}

    <h3>Certificate Eligible Courses</h3>

    {!data.academics.some(
      (record) => record.certificateEligible
    ) && (
      <EmptyState
        message="No courses currently eligible for certificate issuance."
      />
    )}

    {data.academics
      .filter(
        (record) => record.certificateEligible
      )
      .map((record) => (
        <article
          className={styles.lifecycleCard}
          key={record.enrollmentId}
        >
          <div className={styles.lifecycleCardHeader}>
            <div>
              <h4>{record.course.name}</h4>

              <small>
                Batch: {record.batch.batchCode}
              </small>
            </div>

            <span className={styles.activeBadge}>
              Eligible
            </span>
          </div>

          <div className={styles.lifecycleDetails}>
            <span>
              Course Status:{" "}
              {friendly(record.enrollmentStatus)}
            </span>

            <span>
              Final Result:{" "}
              {friendly(record.finalResultStatus)}
            </span>

            <span>
              Completed On:{" "}
              {formatDate(record.completedOn)}
            </span>

            {record.currentResult && (
              <span>
                Final Marks:{" "}
                {record.currentResult.marksObtained}
                {" / "}
                {record.currentResult.maxMarks}
              </span>
            )}
          </div>

          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.primaryButton}
              disabled={
                actionBusy ||
                certificateAction !== null
              }
              onClick={() =>
                openIssueCertificate(record)
              }
            >
              + Issue Certificate
            </button>
          </div>
        </article>
      ))}
  </>
)}
{/* EMPLOYMENT */}

{tab === "employment" && (
  <StudentEmployment
    key={studentId}
    studentId={studentId}
    data={data.employment}
    busy={actionBusy}
    onBusyChange={setActionBusy}
    onRefresh={() => {
      setReload((value) => value + 1);
    }}
  />
)}


      {/* BUSINESS & SUPPORT */}

{tab === "business" && (
  <StudentBusiness
    key={studentId}
    studentId={studentId}
    data={data.businesses}
    busy={actionBusy}
    onBusyChange={setActionBusy}
    onRefresh={() => {
      setReload((value) => value + 1);
    }}
  />
)}

      {/* FOLLOW-UPS */}

{tab === "followUps" && (
  <StudentFollowUp
    key={studentId}
    studentId={studentId}
    data={data.followUps}
    busy={actionBusy}
    onBusyChange={setActionBusy}
    onRefresh={() => {
      setReload((value) => value + 1);
    }}
  />
)}

    </section>
  );
}
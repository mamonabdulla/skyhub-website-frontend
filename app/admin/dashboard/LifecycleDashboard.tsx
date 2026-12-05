
"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  authenticatedFetch,
  readApiError,
} from "../lib/admin-auth";

import ui from "./overview.module.css";
import styles from "./dashboard.module.css";

// =========================================
// TYPES
// =========================================

type LifecycleSummary = {
  generatedAt: string;
  reportDate: string;

  students: {
    totalStudents: number;
    studentsWithActiveCareer: number;
    employedStudents: number;
    activeBusinessOwners: number;
    employedAndBusinessOwner: number;
    studentsWithoutActiveCareerRecord: number;
  };

  academics: {
    completedEnrollments: number;
    evaluatedEnrollments: number;
    passedEnrollments: number;
    failedEnrollments: number;
    completedNotEvaluated: number;
    passRate: number | null;
  };

  certificates: {
    totalCertificateRecords: number;
    issuedCertificates: number;
    revokedCertificates: number;
    eligibleCertificates: number;
  };

  employment: {
    totalEmploymentRecords: number;
    activeEmploymentRecords: number;
    endedEmploymentRecords: number;
    currentlyEmployedStudents: number;
    everEmployedStudents: number;
    academyPlacedStudents: number;
    academyReferredStudents: number;
  };

  businesses: {
    totalBusinessRecords: number;
    activeBusinesses: number;
    activeBusinessOwners: number;
    planningBusinesses: number;
    onHoldBusinesses: number;
    closedBusinesses: number;
    academySupportedBusinesses: number;
    academySupportedBusinessOwners: number;
  };

  businessSupport: {
    totalSupportRecords: number;
    requestedSupports: number;
    inProgressSupports: number;
    pendingSupports: number;
    completedSupports: number;
    cancelledSupports: number;
  };

  followUps: {
    totalFollowUps: number;
    pendingFollowUps: number;
    todayFollowUps: number;
    overdueFollowUps: number;
    upcomingFollowUps: number;
    completedFollowUps: number;
    cancelledFollowUps: number;
  };
};

type FollowUpAlert = {
  id: string;
  title: string;
  followUpType: string;
  priority: string;
  channel: string | null;
  scheduledOn: string;
  status: string;
  alertType: "TODAY" | "OVERDUE";

  student: {
    id: string;
    studentId: string;
    fullName: string;
    phone: string | null;
  };
};

type AlertResponse = {
  reportDate: string;
  data: FollowUpAlert[];

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type AlertFilter =
  | "ALL"
  | "TODAY"
  | "OVERDUE";

type Props = {
  reload: number;
};

type Metric = {
  label: string;
  value: number | string;
  note: string;
  tone?: string;
};

type SummaryItem = {
  label: string;
  value: number | string;
};

// =========================================
// HELPERS
// =========================================

function number(value: number) {
  return new Intl.NumberFormat(
    "en-BD"
  ).format(value);
}

function percentage(value: number | null) {
  return value === null
    ? "N/A"
    : `${value.toFixed(1)}%`;
}

function friendly(value?: string | null) {
  if (!value) return "—";

  const labels: Record<string, string> = {
    WHATSAPP: "WhatsApp",
    SMS: "SMS",
    PHONE_CALL: "Phone Call",
    IN_PERSON: "In Person",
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

function date(value?: string | null) {
  if (!value) return "—";

  const parsed = new Date(value);

  if (
    Number.isNaN(parsed.getTime())
  ) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: "Asia/Dhaka",
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  ).format(parsed);
}

function dateTime(value: string) {
  const parsed = new Date(value);

  if (
    Number.isNaN(parsed.getTime())
  ) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: "Asia/Dhaka",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }
  ).format(parsed);
}

// =========================================
// API HELPERS
// =========================================

async function fetchSummary(
  signal: AbortSignal
): Promise<LifecycleSummary> {
  const response = await authenticatedFetch(
    "/student-lifecycle/dashboard/summary",
    {
      method: "GET",
      signal,
    }
  );

  if (!response.ok) {
    throw new Error(
      await readApiError(response)
    );
  }

  const data =
    (await response.json()) as LifecycleSummary;

  if (
    !data ||
    !data.students ||
    !data.academics ||
    !data.certificates ||
    !data.employment ||
    !data.businesses ||
    !data.businessSupport ||
    !data.followUps
  ) {
    throw new Error(
      "Lifecycle dashboard API response is incomplete."
    );
  }

  return data;
}

async function fetchAlerts(
  signal: AbortSignal,
  filter: AlertFilter,
  page: number
): Promise<AlertResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: "10",
  });

  if (filter !== "ALL") {
    params.set(
      "scheduleFilter",
      filter
    );
  }

  const response = await authenticatedFetch(
    `/student-lifecycle/dashboard/follow-up-alerts?${params.toString()}`,
    {
      method: "GET",
      signal,
    }
  );

  if (!response.ok) {
    throw new Error(
      await readApiError(response)
    );
  }

  const data =
    (await response.json()) as AlertResponse;

  if (
    !data ||
    !Array.isArray(data.data) ||
    !data.pagination
  ) {
    throw new Error(
      "Follow-up alert response is incomplete."
    );
  }

  return data;
}

// =========================================
// COMMON UI COMPONENTS
// =========================================

function SectionIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 3v18h18" />
      <path d="m7 15 4-4 4 2 6-7" />
      <path d="M17 6h4v4" />
    </svg>
  );
}

function MetricCard({
  item,
}: {
  item: Metric;
}) {
  return (
    <article
      className={ui.kpi}
      data-tone={item.tone ?? "blue"}
    >
      <div className={ui.kpiTop}>
        <span className={ui.kpiIcon}>
          <SectionIcon />
        </span>

        <span className={ui.kpiLabel}>
          {item.label}
        </span>
      </div>

      <strong className={ui.kpiValue}>
        {typeof item.value === "number"
          ? number(item.value)
          : item.value}
      </strong>

      <p>{item.note}</p>
    </article>
  );
}

function ReportPanel({
  title,
  description,
  items,
  note,
}: {
  title: string;
  description: string;
  items: SummaryItem[];
  note?: string;
}) {
  return (
    <section className={ui.panel}>
      <header className={ui.panelHeader}>
        <div className={ui.panelIdentity}>
          <span className={ui.panelIcon}>
            <SectionIcon />
          </span>

          <div>
            <h2>{title}</h2>

            <p>{description}</p>
          </div>
        </div>
      </header>

      <dl className={ui.summary}>
        {items.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>

            <dd>
              {typeof item.value === "number"
                ? number(item.value)
                : item.value}
            </dd>
          </div>
        ))}
      </dl>

      {note && (
        <p className={ui.footnote}>
          {note}
        </p>
      )}
    </section>
  );
}

function ErrorNotice({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      className={styles.dashboardError}
      role="alert"
    >
      <div>
        <strong>
          Unable to load data
        </strong>

        <p>{message}</p>
      </div>

      <button
        type="button"
        className={ui.refresh}
        onClick={onRetry}
      >
        Try Again
      </button>
    </div>
  );
}

// =========================================
// CAREER ANALYTICS
// =========================================

function CareerAnalytics({
  data,
}: {
  data: LifecycleSummary;
}) {
  const students = data.students;
  const employment = data.employment;
  const businesses = data.businesses;

  const total = students.totalStudents;

  const items = [
    {
      label: "Students With Active Career",
      value: students.studentsWithActiveCareer,
    },
    {
      label: "Currently Employed Students",
      value: employment.currentlyEmployedStudents,
    },
    {
      label: "Active Business Owners",
      value: businesses.activeBusinessOwners,
    },
    {
      label: "Academy Placed Students",
      value: employment.academyPlacedStudents,
    },
    {
      label: "Academy Referred Students",
      value: employment.academyReferredStudents,
    },
    {
      label: "Academy Supported Business Owners",
      value:
        businesses.academySupportedBusinessOwners,
    },
  ];

  return (
    <section className={ui.panel}>
      <header className={ui.panelHeader}>
        <div className={ui.panelIdentity}>
          <span className={ui.panelIcon}>
            <SectionIcon />
          </span>

          <div>
            <h2>Career Outcomes</h2>

            <p>
              Student employment and
              entrepreneurship performance.
            </p>
          </div>
        </div>
      </header>

      <div className={ui.salesChart}>
        {items.map((item) => {
          const progress =
            total > 0
              ? Math.min(
                  100,
                  (item.value / total) * 100
                )
              : 0;

          return (
            <div key={item.label}>
              <div className={ui.salesLabel}>
                <span>{item.label}</span>

                <strong>
                  {number(item.value)}
                </strong>
              </div>

              <div
                className={ui.progress}
                role="progressbar"
                aria-label={item.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <div
                  style={{
                    width: `${progress}%`,
                  }}
                />
              </div>

              <p>
                {total > 0
                  ? `${progress.toFixed(1)}% of registered students`
                  : "No registered students"}
              </p>
            </div>
          );
        })}
      </div>

      <dl className={ui.summary}>
        <div>
          <dt>
            Employed & Business Owner
          </dt>

          <dd>
            {number(
              students.employedAndBusinessOwner
            )}
          </dd>
        </div>

        <div>
          <dt>
            Without Active Career Record
          </dt>

          <dd>
            {number(
              students.studentsWithoutActiveCareerRecord
            )}
          </dd>
        </div>
      </dl>

      <p className={ui.footnote}>
        Employment and business ownership can
        overlap. Students without active career
        records are not necessarily unemployed.
        Placement and referral figures include
        recorded employment history.
      </p>
    </section>
  );
}

// =========================================
// FOLLOW-UP ALERTS
// =========================================

function FollowUpAlerts({
  reload,
}: {
  reload: number;
}) {
  const [filter, setFilter] =
    useState<AlertFilter>("ALL");

  const [page, setPage] =
    useState(1);

  const [retry, setRetry] =
    useState(0);

  const [data, setData] =
    useState<AlertResponse | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    const controller =
      new AbortController();

    async function load() {
      setLoading(true);
      setError("");
      setData(null);

      try {
        const result = await fetchAlerts(
          controller.signal,
          filter,
          page
        );

        if (
          !controller.signal.aborted
        ) {
          const lastPage = Math.max(
            1,
            result.pagination.totalPages
          );

          if (page > lastPage) {
            setPage(lastPage);
            return;
          }

          setData(result);
        }
      } catch (error) {
        if (
          controller.signal.aborted
        ) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load follow-up alerts."
        );
      } finally {
        if (
          !controller.signal.aborted
        ) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => controller.abort();
  }, [filter, page, reload, retry]);

  const filters: {
    value: AlertFilter;
    label: string;
  }[] = [
    {
      value: "ALL",
      label: "All Alerts",
    },
    {
      value: "TODAY",
      label: "Due Today",
    },
    {
      value: "OVERDUE",
      label: "Overdue",
    },
  ];

  return (
    <section
      className={ui.panel}
      id="follow-up-alerts"
    >
      <header className={ui.panelHeader}>
        <div className={ui.panelIdentity}>
          <span className={ui.panelIcon}>
            <SectionIcon />
          </span>

          <div>
            <h2>Student Follow-up Alerts</h2>

            <p>
              Pending communications that are
              due today or overdue.
            </p>
          </div>
        </div>
      </header>

      <div className={ui.filters}>
        {filters.map((item) => (
          <button
            type="button"
            key={item.value}
            data-active={
              filter === item.value
            }
            aria-pressed={
              filter === item.value
            }
            disabled={loading}
            onClick={() => {
              setFilter(item.value);
              setPage(1);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && (
        <div
          className={ui.loading}
          role="status"
        >
          <span
            className={
              styles.loadingSpinner
            }
          />

          <p>
            Loading follow-up alerts...
          </p>
        </div>
      )}

      {!loading && error && (
        <ErrorNotice
          message={error}
          onRetry={() =>
            setRetry(
              (value) => value + 1
            )
          }
        />
      )}

      {!loading &&
        !error &&
        data && (
          <>
            {data.data.length === 0 ? (
              <div className={ui.allClear}>
                <strong>
                  {filter === "ALL"
                    ? "All Clear"
                    : "No Matching Alerts"}
                </strong>

                <p>
                  {filter === "ALL"
                    ? "No due or overdue follow-ups."
                    : "No follow-ups in this category."}
                </p>
              </div>
            ) : (
              <div className={ui.tableWrap}>
                <table className={ui.table}>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Follow-up</th>
                      <th>Scheduled Date</th>
                      <th>Channel</th>
                      <th>Priority</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.data.map(
                      (alert) => (
                        <tr key={alert.id}>
                          <td>
                            <div
                              className={
                                ui.tableIdentity
                              }
                            >
                              <div>
                                <strong>
                                  {
                                    alert.student
                                      .fullName
                                  }
                                </strong>

                                <small>
                                  {
                                    alert.student
                                      .studentId
                                  }
                                </small>

                                <small>
                                  {alert.student
                                    .phone ??
                                    "No phone"}
                                </small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <div
                              className={
                                ui.tableIdentity
                              }
                            >
                              <div>
                                <strong>
                                  {alert.title}
                                </strong>

                                <small>
                                  {friendly(
                                    alert.followUpType
                                  )}
                                </small>
                              </div>
                            </div>
                          </td>

                          <td>
                            {date(
                              alert.scheduledOn
                            )}
                          </td>

                          <td>
                            {friendly(
                              alert.channel
                            )}
                          </td>

                          <td>
                            <span
                              className={
                                ui.status
                              }
                              data-tone={
                                alert.priority ===
                                "URGENT"
                                  ? "danger"
                                  : alert.priority ===
                                    "HIGH"
                                    ? "warning"
                                    : "blue"
                              }
                            >
                              <i />

                              {friendly(
                                alert.priority
                              )}
                            </span>
                          </td>

                          <td>
                            <span
                              className={
                                ui.status
                              }
                              data-tone={
                                alert.alertType ===
                                "OVERDUE"
                                  ? "danger"
                                  : "warning"
                              }
                            >
                              <i />

                              {alert.alertType ===
                              "OVERDUE"
                                ? "Overdue"
                                : "Due Today"}
                            </span>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <div
              className={ui.filters}
              style={{
                marginTop: 18,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <small>
                {number(
                  data.pagination.total
                )}{" "}
                alert(s) · Page{" "}
                {data.pagination.page} of{" "}
                {Math.max(
                  1,
                  data.pagination.totalPages
                )}
              </small>

              <button
                type="button"
                disabled={
                  loading || page <= 1
                }
                onClick={() =>
                  setPage((value) =>
                    Math.max(1, value - 1)
                  )
                }
              >
                Previous
              </button>

              <button
                type="button"
                disabled={
                  loading ||
                  page >=
                    data.pagination.totalPages
                }
                onClick={() =>
                  setPage(
                    (value) => value + 1
                  )
                }
              >
                Next
              </button>
            </div>

            <p className={ui.footnote}>
              Report date:{" "}
              {date(data.reportDate)}.
              Manage follow-ups from the
              corresponding student profile.
            </p>
          </>
        )}
    </section>
  );
}

// =========================================
// MAIN LIFECYCLE DASHBOARD
// =========================================

export default function LifecycleDashboard({
  reload,
}: Props) {
  const [data, setData] =
    useState<LifecycleSummary | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [retry, setRetry] =
    useState(0);

  useEffect(() => {
    const controller =
      new AbortController();

    async function load() {
      setLoading(true);
      setError("");
      setData(null);

      try {
        const result =
          await fetchSummary(
            controller.signal
          );

        if (
          !controller.signal.aborted
        ) {
          setData(result);
        }
      } catch (error) {
        if (
          controller.signal.aborted
        ) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load lifecycle statistics."
        );
      } finally {
        if (
          !controller.signal.aborted
        ) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => controller.abort();
  }, [reload, retry]);

  const metrics: Metric[] =
    data
      ? [
          {
            label: "Completed Courses",
            value:
              data.academics
                .completedEnrollments,
            note: "Completed course enrollments",
            tone: "blue",
          },
          {
            label: "Final Exam Pass Rate",
            value: percentage(
              data.academics.passRate
            ),
            note: `${data.academics.passedEnrollments} passed · ${data.academics.failedEnrollments} failed`,
            tone: "green",
          },
          {
            label: "Employed Students",
            value:
              data.employment
                .currentlyEmployedStudents,
            note: "Students with active employment",
            tone: "cyan",
          },
          {
            label: "Active Business Owners",
            value:
              data.businesses
                .activeBusinessOwners,
            note: "Students with active businesses",
            tone: "purple",
          },
          {
            label: "Issued Certificates",
            value:
              data.certificates
                .issuedCertificates,
            note: `${data.certificates.eligibleCertificates} eligible enrollments`,
            tone: "green",
          },
          {
            label: "Pending Business Support",
            value:
              data.businessSupport
                .pendingSupports,
            note: `${data.businessSupport.completedSupports} completed supports`,
            tone: "orange",
          },
          {
            label: "Pending Follow-ups",
            value:
              data.followUps
                .pendingFollowUps,
            note: `${data.followUps.upcomingFollowUps} upcoming`,
            tone: "blue",
          },
          {
            label: "Overdue Follow-ups",
            value:
              data.followUps
                .overdueFollowUps,
            note: `${data.followUps.todayFollowUps} due today`,
            tone: "orange",
          },
        ]
      : [];

  return (
    <div
      id="lifecycle"
      className={styles.lifecycleDashboard}
    >
      {/* SECTION HEADER */}

      <div className={ui.sectionHeading}>
        <div>
          <span>
            STUDENT LIFECYCLE INTELLIGENCE
          </span>

          <h2>
            Academic & Career Performance
          </h2>
        </div>
      </div>

      {/* SUMMARY LOADING */}

      {loading && (
        <div
          className={ui.loading}
          role="status"
        >
          <span
            className={
              styles.loadingSpinner
            }
          />

          <strong>
            Loading Lifecycle Analytics
          </strong>

          <p>
            Synchronizing academic and
            career information...
          </p>
        </div>
      )}

      {/* SUMMARY ERROR */}

      {!loading && error && (
        <ErrorNotice
          message={error}
          onRetry={() =>
            setRetry(
              (value) => value + 1
            )
          }
        />
      )}

      {/* LIFECYCLE STATISTICS */}

      {!loading &&
        !error &&
        data && (
          <>
            <section
              className={ui.kpiGrid}
            >
              {metrics.map((item) => (
                <MetricCard
                  item={item}
                  key={item.label}
                />
              ))}
            </section>

            {/* ACADEMIC & CAREER */}

            <div className={ui.equalGrid}>
              <ReportPanel
                title="Final Examination Analytics"
                description="Latest final result per evaluated enrollment."
                items={[
                  {
                    label: "Completed Enrollments",
                    value:
                      data.academics
                        .completedEnrollments,
                  },
                  {
                    label: "Evaluated Enrollments",
                    value:
                      data.academics
                        .evaluatedEnrollments,
                  },
                  {
                    label: "Passed",
                    value:
                      data.academics
                        .passedEnrollments,
                  },
                  {
                    label: "Failed",
                    value:
                      data.academics
                        .failedEnrollments,
                  },
                  {
                    label: "Completed But Not Evaluated",
                    value:
                      data.academics
                        .completedNotEvaluated,
                  },
                  {
                    label: "Pass Rate",
                    value: percentage(
                      data.academics.passRate
                    ),
                  },
                ]}
                note="Pass rate is based on evaluated enrollments, including eligible active enrollments. Retake history is not counted as multiple enrollments."
              />

              <CareerAnalytics
                data={data}
              />
            </div>

            {/* CERTIFICATE & EMPLOYMENT */}

            <div className={ui.equalGrid}>
              <ReportPanel
                title="Certificate Analytics"
                description="Certificate issuance and eligibility overview."
                items={[
                  {
                    label: "Total Certificate Records",
                    value:
                      data.certificates
                        .totalCertificateRecords,
                  },
                  {
                    label: "Issued Certificates",
                    value:
                      data.certificates
                        .issuedCertificates,
                  },
                  {
                    label: "Revoked Certificates",
                    value:
                      data.certificates
                        .revokedCertificates,
                  },
                  {
                    label: "Eligible Enrollments",
                    value:
                      data.certificates
                        .eligibleCertificates,
                  },
                ]}
                note="Certificate eligibility requires course completion, a passing final result and no existing certificate record."
              />

              <ReportPanel
                title="Employment Analytics"
                description="Current and historical employment records."
                items={[
                  {
                    label: "Total Employment Records",
                    value:
                      data.employment
                        .totalEmploymentRecords,
                  },
                  {
                    label: "Active Employment Records",
                    value:
                      data.employment
                        .activeEmploymentRecords,
                  },
                  {
                    label: "Ended Employment Records",
                    value:
                      data.employment
                        .endedEmploymentRecords,
                  },
                  {
                    label: "Currently Employed Students",
                    value:
                      data.employment
                        .currentlyEmployedStudents,
                  },
                  {
                    label: "Ever Employed Students",
                    value:
                      data.employment
                        .everEmployedStudents,
                  },
                  {
                    label: "Academy Placed Students",
                    value:
                      data.employment
                        .academyPlacedStudents,
                  },
                  {
                    label: "Academy Referred Students",
                    value:
                      data.employment
                        .academyReferredStudents,
                  },
                ]}
                note="Employment record counts and unique student counts are different."
              />
            </div>

            {/* BUSINESS & SUPPORT */}

            <div className={ui.equalGrid}>
              <ReportPanel
                title="Business Analytics"
                description="Student entrepreneurship and business status."
                items={[
                  {
                    label: "Total Business Records",
                    value:
                      data.businesses
                        .totalBusinessRecords,
                  },
                  {
                    label: "Active Businesses",
                    value:
                      data.businesses
                        .activeBusinesses,
                  },
                  {
                    label: "Active Business Owners",
                    value:
                      data.businesses
                        .activeBusinessOwners,
                  },
                  {
                    label: "Planning",
                    value:
                      data.businesses
                        .planningBusinesses,
                  },
                  {
                    label: "On Hold",
                    value:
                      data.businesses
                        .onHoldBusinesses,
                  },
                  {
                    label: "Closed",
                    value:
                      data.businesses
                        .closedBusinesses,
                  },
                  {
                    label: "Academy Supported Businesses",
                    value:
                      data.businesses
                        .academySupportedBusinesses,
                  },
                  {
                    label: "Academy Supported Owners",
                    value:
                      data.businesses
                        .academySupportedBusinessOwners,
                  },
                ]}
              />

              <ReportPanel
                title="Business Support Analytics"
                description="Academy business support performance."
                items={[
                  {
                    label: "Total Support Records",
                    value:
                      data.businessSupport
                        .totalSupportRecords,
                  },
                  {
                    label: "Requested",
                    value:
                      data.businessSupport
                        .requestedSupports,
                  },
                  {
                    label: "In Progress",
                    value:
                      data.businessSupport
                        .inProgressSupports,
                  },
                  {
                    label: "Pending",
                    value:
                      data.businessSupport
                        .pendingSupports,
                  },
                  {
                    label: "Completed",
                    value:
                      data.businessSupport
                        .completedSupports,
                  },
                  {
                    label: "Cancelled",
                    value:
                      data.businessSupport
                        .cancelledSupports,
                  },
                ]}
                note="Pending supports include requested and in-progress records."
              />
            </div>

            {/* FOLLOW-UP OVERVIEW */}

            <ReportPanel
              title="Follow-up Analytics"
              description="Student communication and relationship tracking."
              items={[
                {
                  label: "Total Follow-ups",
                  value:
                    data.followUps
                      .totalFollowUps,
                },
                {
                  label: "Pending",
                  value:
                    data.followUps
                      .pendingFollowUps,
                },
                {
                  label: "Due Today",
                  value:
                    data.followUps
                      .todayFollowUps,
                },
                {
                  label: "Overdue",
                  value:
                    data.followUps
                      .overdueFollowUps,
                },
                {
                  label: "Upcoming",
                  value:
                    data.followUps
                      .upcomingFollowUps,
                },
                {
                  label: "Completed",
                  value:
                    data.followUps
                      .completedFollowUps,
                },
                {
                  label: "Cancelled",
                  value:
                    data.followUps
                      .cancelledFollowUps,
                },
              ]}
              note="Due today, overdue and upcoming are subdivisions of pending follow-ups. Dates use Bangladesh time."
            />

            <p className={ui.footnote}>
              Report date:{" "}
              {date(data.reportDate)}
              {" · "}
              Updated:{" "}
              {dateTime(data.generatedAt)}
              {" BDT"}
            </p>
          </>
        )}

      {/* INDEPENDENT FOLLOW-UP ALERTS */}

      <FollowUpAlerts reload={reload} />
    </div>
  );
}

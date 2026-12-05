
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  authenticatedFetch,
  readApiError,
} from "../../lib/admin-auth";

import styles from "./student-management.module.css";

type Enrollment = {
  id: string;
  status: string;
  feeAtEnrollment: string;
  enrolledOn: string;
  notes: string | null;
  course: {
    id: string;
    code: string;
    name: string;
  };
  batch: {
    id: string;
    batchCode: string;
    title: string | null;
    schedule: string | null;
    startDate: string | null;
    status: string;
  };
};

type EnrollmentEvent = {
  id: string;
  action: string;
  createdAt: string;
  details: Record<string, unknown> | null;
};

type EnrollmentResult = {
  data: Enrollment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

function formatDate(value?: string | null): string {
  if (!value) return "—";

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(parsed);
}

function friendly(value: string): string {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

async function request<T>(path: string): Promise<T> {
  const response = await authenticatedFetch(path);

  if (!response.ok) {
    throw new Error(await readApiError(response));
  }

  return (await response.json()) as T;
}

export default function StudentCourseEnrollments({
  studentId,
}: {
  studentId: string;
}) {
  const router = useRouter();

  const [enrollments, setEnrollments] =
    useState<Enrollment[]>([]);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [reload, setReload] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [expandedId, setExpandedId] =
    useState<string | null>(null);

  const [eventsById, setEventsById] = useState<
    Record<string, EnrollmentEvent[]>
  >({});

  const [eventLoading, setEventLoading] =
    useState<string | null>(null);

  const [eventError, setEventError] = useState("");

  // =========================================
  // LOAD STUDENT COURSE ENROLLMENTS
  // =========================================

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          studentId,
          page: String(page),
          limit: "20",
        });

        const result = await request<EnrollmentResult>(
          `/course-management/enrollments?${params.toString()}`
        );

        if (!active) return;

        setEnrollments(result.data);
        setTotal(result.pagination.total);
        setTotalPages(result.pagination.totalPages);
      } catch (caught) {
        if (!active) return;

        setError(
          caught instanceof Error
            ? caught.message
            : "Unable to load enrollments."
        );

        setEnrollments([]);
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
  }, [studentId, page, reload]);

  // =========================================
  // ENROLLMENT HISTORY
  // =========================================

  async function toggleHistory(id: string) {
    setEventError("");

    if (expandedId === id) {
      setExpandedId(null);
      return;
    }

    setExpandedId(id);

    if (eventsById[id]) {
      return;
    }

    setEventLoading(id);

    try {
      const records = await request<EnrollmentEvent[]>(
        `/course-management/enrollments/${id}/history`
      );

      setEventsById((current) => ({
        ...current,
        [id]: records,
      }));
    } catch (caught) {
      setEventError(
        caught instanceof Error
          ? caught.message
          : "Unable to load enrollment history."
      );
    } finally {
      setEventLoading(null);
    }
  }

  // =========================================
  // UI
  // =========================================

  return (
    <section>
      <div className={styles.sectionHeader}>
        <div>
          <h3>Courses & Enrollments</h3>

          <p className={styles.muted}>
            {loading
              ? "Loading..."
              : `${total} enrollment record(s)`}
          </p>
        </div>

        <div className={styles.itemActions}>
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setEventsById({});
              setExpandedId(null);
              setReload((current) => current + 1);
            }}
          >
            Refresh
          </button>

          <button
            type="button"
            onClick={() =>
              router.push(
                "/admin/dashboard/course-management"
              )
            }
          >
            Manage Enrollments
          </button>
        </div>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {eventError && (
        <p className={styles.error} role="alert">
          {eventError}
        </p>
      )}

      {!loading &&
        !error &&
        enrollments.length === 0 && (
          <p className={styles.muted}>
            No courses assigned yet. Use Course & Batch
            Management to enroll this student.
          </p>
        )}

      <div className={styles.list}>
        {enrollments.map((enrollment) => (
          <div key={enrollment.id}>
            <div className={styles.listItem}>
              <div>
                <strong>
                  {enrollment.course.name}
                </strong>

                <small>
                  {enrollment.course.code}
                  {" · Batch: "}
                  {enrollment.batch.batchCode}

                  {enrollment.batch.title
                    ? ` (${enrollment.batch.title})`
                    : ""}
                </small>

                <small>
                  Enrolled:{" "}
                  {formatDate(enrollment.enrolledOn)}
                  {" · Fee: ৳"}
                  {Number(
                    enrollment.feeAtEnrollment
                  ).toLocaleString("en-BD")}
                </small>

                {enrollment.batch.schedule && (
                  <small>
                    Schedule:{" "}
                    {enrollment.batch.schedule}
                  </small>
                )}

                {enrollment.notes && (
                  <small>
                    Notes: {enrollment.notes}
                  </small>
                )}

                <small>
                  <span className={styles.statusTag}>
                    {friendly(enrollment.status)}
                  </span>
                </small>
              </div>

              <div className={styles.itemActions}>
                <button
                  type="button"
                  onClick={() =>
                    void toggleHistory(enrollment.id)
                  }
                >
                  {expandedId === enrollment.id
                    ? "Hide History"
                    : "View History"}
                </button>
              </div>
            </div>

            {/* ENROLLMENT HISTORY */}

            {expandedId === enrollment.id && (
              <div className={styles.editor}>
                <h3>Enrollment History</h3>

                {eventLoading === enrollment.id ? (
                  <p className={styles.muted}>
                    Loading history...
                  </p>
                ) : (eventsById[enrollment.id] ?? [])
                    .length === 0 ? (
                  <p className={styles.muted}>
                    No history records found.
                  </p>
                ) : (
                  <div className={styles.timeline}>
                    {eventsById[enrollment.id].map(
                      (record) => (
                        <div
                          key={record.id}
                          className={
                            styles.timelineItem
                          }
                        >
                          <span
                            className={
                              styles.timelineDot
                            }
                          />

                          <div>
                            <strong>
                              {friendly(record.action)}
                            </strong>

                            <p>
                              {record.details
                                ? JSON.stringify(
                                    record.details
                                  )
                                : "Enrollment updated"}
                            </p>

                            <small>
                              {formatDate(
                                record.createdAt
                              )}
                            </small>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* PAGINATION */}

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <span>
            Page {page} of {totalPages}
          </span>

          <div>
            <button
              type="button"
              disabled={loading || page <= 1}
              onClick={() => {
                setExpandedId(null);
                setPage(
                  (current) => current - 1
                );
              }}
            >
              Previous
            </button>

            <button
              type="button"
              disabled={
                loading || page >= totalPages
              }
              onClick={() => {
                setExpandedId(null);
                setPage(
                  (current) => current + 1
                );
              }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

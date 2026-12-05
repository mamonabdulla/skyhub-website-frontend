"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import Link from "next/link";

import { useAdmin } from "./admin-context";
import { authenticatedFetch } from "../lib/admin-auth";

import styles from "./dashboard.module.css";
import ui from "./overview.module.css";

import AlertDetailsModal, {
  type AlertDetailsType,
} from "./AlertDetailsModal";

import alertStyles from "./alert-details.module.css";

import LifecycleDashboard from "./LifecycleDashboard";
// =========================================
// TYPES
// =========================================

type CountMap = Record<string, number>;

type Batch = {
  id: string;
  batchCode: string;
  title: string | null;
  status: string;
  startDate: string | null;
  endDate: string | null;
  schedule: string | null;
  capacity: number | null;
  courseId: string;
  courseName: string;
  courseCode: string;
  totalEnrollments: number;
  occupiedSeats: number;
  activeStudents: number;
  pendingStudents: number;
  onHoldStudents: number;
  availableSeats: number | null;
  occupancyPercentage: number | null;
  isFull: boolean;
};

type Course = {
  id: string;
  code: string;
  name: string;
  status: string;
  standardFee: string;
  totalEnrollments: number;
  coursesSold: number;
  monthlyCoursesSold: number;
  pendingEnrollments: number;
  enrollmentValue: string;
};

type Collection = {
  month: string;
  collection: string;
  refund: string;
  netCollection: string;
};

type DashboardData = {
  metrics: {
    totalStudents: number;
    activeStudents: number;
    inactiveStudents: number;
    activeAdmissions: number;
    activeBatches: number;
    outstandingFees: string;
  };

  studentStatistics: {
    totalStudents: number;
    activeStudents: number;
    inactiveStudents: number;
  };

  admissionStatistics: {
    totalAdmissions: number;
    pendingAdmissions: number;
    approvedAdmissions: number;
    enrolledAdmissions: number;
    rejectedAdmissions: number;
    statusBreakdown: CountMap;
  };

  courseStatistics: {
    totalCourses: number;
    activeCourses: number;
    inactiveCourses: number;
    totalEnrollments: number;
    totalCoursesSold: number;
    monthlyCoursesSold: number;
    pendingEnrollments: number;
    activeEnrollments: number;
    onHoldEnrollments: number;
    completedEnrollments: number;
    cancelledEnrollments: number;
    withdrawnEnrollments: number;
    transferredEnrollments: number;
    statusBreakdown: CountMap;
  };

  batchStatistics: {
    totalBatches: number;
    runningBatches: number;
    plannedBatches: number;
    completedBatches: number;
    cancelledBatches: number;
  };

  seatStatistics: {
    totalCapacity: number;
    occupiedSeats: number;
    availableSeats: number;
    totalOccupiedSeats: number;
    batchesWithoutCapacity: number;
    occupancyPercentage: number | null;
  };

  financeStatistics: {
    totalFeeAccounts: number;
    totalCourseFee: string;
    totalDiscount: string;
    netPayable: string;
    totalCollection: string;
    totalRefund: string;
    netCollection: string;
    outstandingFees: string;
    creditBalance: string;
    accountsWithDue: number;
    todayCollection: string;
    todayRefund: string;
    monthlyCollection: string;
    monthlyRefund: string;
  };

  academicStatistics: {
    totalClasses: number;
    todayClasses: number;
    upcomingClasses: number;
    overdueClasses: number;
    scheduledClasses: number;
    completedClasses: number;
    cancelledClasses: number;
  };

  attendanceStatistics: {
    present: number;
    absent: number;
    late: number;
    excused: number;
    totalMarked: number;
    countedClasses: number;
    attendedClasses: number;
    attendancePercentage: number | null;
  };

  coursePerformance: Course[];
  batchOverview: Batch[];
  collectionTrend: Collection[];

  recentApplications: {
    id: string;
    applicationId: string;
    fullName: string;
    preferredCourse: string | null;
    status: string;
    createdAt: string;
  }[];

  upcomingClasses: {
    id: string;
    topic: string;
    sessionDate: string;
    startTime: string | null;
    endTime: string | null;
    status: string;
    batch: {
      id: string;
      batchCode: string;
      title: string | null;
    };
    course: {
      id: string;
      name: string;
      code: string;
    };
  }[];

  recentTransactions: {
    id: string;
    type: string;
    amount: string;
    method: string;
    transactionDate: string;
    status: string;
    courseName: string;
    batchCode: string;
    studentId: string;
  }[];

  alerts: {
    pendingAdmissions: number;
    lowSeatBatches: Batch[];
    fullBatches: Batch[];
    batchesWithoutCapacity: number;
    overdueClasses: number;
    accountsWithDue: number;
    outstandingFees: string;
  };

  lastUpdated: string;
};

// =========================================
// FORMATTERS
// =========================================

function number(value: number) {
  return new Intl.NumberFormat("en-BD").format(value);
}

function money(value: string) {
  const negative = value.startsWith("-");
  const absolute = negative ? value.slice(1) : value;

  const [whole, fraction = "00"] =
    absolute.split(".");

  return `${negative ? "-" : ""}৳${whole.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  )}.${fraction.padEnd(2, "0")}`;
}

function compactMoney(value: string) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "—";

  return `৳${new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount)}`;
}

function date(value: string | null) {
  if (!value) return "Not set";

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function dateTime(value: string) {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(parsed);
}

function time(value: string | null) {
  if (!value) return "Time not set";

  const match = value.match(
    /^(\d{1,2}):(\d{2})(?::\d{2})?$/
  );

  if (!match) return value;

  const hour = Number(match[1]);
  const minute = Number(match[2]);

  if (hour > 23 || minute > 59) return value;

  return `${hour % 12 || 12}:${match[2]} ${
    hour >= 12 ? "PM" : "AM"
  }`;
}

function status(value: string) {
  if (value === "COUNSELING") return "Under Review";

  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function percentage(value: number | null) {
  return value === null
    ? "N/A"
    : `${value.toFixed(1)}%`;
}

function month(value: string) {
  const parsed = new Date(`${value}-01T00:00:00Z`);

  if (Number.isNaN(parsed.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  }).format(parsed);
}

// =========================================
// SVG ICON SYSTEM
// =========================================

type IconName =
  | "users"
  | "admission"
  | "sales"
  | "layers"
  | "seat"
  | "wallet"
  | "calendar"
  | "attendance"
  | "chart"
  | "refresh"
  | "arrow"
  | "alert"
  | "check"
  | "clock"
  | "grid"
  | "book"
  | "activity"
  | "refund";

function Icon({
  name,
  size = 20,
}: {
  name: IconName;
  size?: number;
}) {
  const icons: Record<IconName, ReactNode> = {
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),

    admission: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <rect x="9" y="2" width="6" height="4" rx="1" />
        <path d="m9 14 2 2 4-5" />
      </>
    ),

    sales: (
      <>
        <rect x="3" y="6" width="18" height="15" rx="2" />
        <path d="M8 6V4a4 4 0 0 1 8 0v2M8 12h8" />
      </>
    ),

    layers: (
      <>
        <path d="m12 2 10 5-10 5L2 7l10-5ZM2 12l10 5 10-5M2 17l10 5 10-5" />
      </>
    ),

    seat: (
      <>
        <rect x="5" y="3" width="14" height="11" rx="3" />
        <path d="M3 11v7h18v-7M6 18v3M18 18v3" />
      </>
    ),

    wallet: (
      <>
        <rect x="3" y="5" width="18" height="15" rx="3" />
        <path d="M3 8V5l14-3M21 11h-6a2 2 0 0 0 0 4h6" />
      </>
    ),

    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18M8 15h2M14 15h2" />
      </>
    ),

    attendance: (
      <>
        <path d="m2 10 10-5 10 5-10 5-10-5Z" />
        <path d="M6 12v6c4 3 8 3 12 0v-6M22 10v7" />
      </>
    ),

    chart: (
      <>
        <path d="M3 3v18h18M7 15l4-4 4 2 6-7" />
        <path d="M17 6h4v4" />
      </>
    ),

    refresh: (
      <>
        <path d="M20 7v5h-5M4 17v-5h5" />
        <path d="M6 8a7 7 0 0 1 12-2l2 6M4 12l2 6a7 7 0 0 0 12-2" />
      </>
    ),

    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,

    alert: (
      <>
        <path d="m12 3 10 18H2L12 3Z" />
        <path d="M12 9v5M12 17h.01" />
      </>
    ),

    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),

    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),

    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),

    book: (
      <>
        <path d="M12 5v16M12 5C9 3 5 3 2 4v16c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1Z" />
      </>
    ),

    activity: (
      <path d="M2 12h5l3-8 4 16 3-8h5" />
    ),

    refund: (
      <>
        <path d="M9 14 3 8l6-6M3 8h11a7 7 0 1 1 0 14h-3" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

// =========================================
// COMMON COMPONENTS
// =========================================

function Status({ value }: { value: string }) {
  let tone = "warning";

  if (
    [
      "ACTIVE",
      "APPROVED",
      "ENROLLED",
      "RUNNING",
      "COMPLETED",
      "PAYMENT",
    ].includes(value)
  ) {
    tone = "success";
  }

  if (
    [
      "CANCELLED",
      "REJECTED",
      "WITHDRAWN",
      "REFUND",
      "ABSENT",
    ].includes(value)
  ) {
    tone = "danger";
  }

  if (["PLANNED", "SCHEDULED"].includes(value)) {
    tone = "blue";
  }

  return (
    <span className={ui.status} data-tone={tone}>
      <i />
      {status(value)}
    </span>
  );
}

function Panel({
  title,
  description,
  icon,
  href,
  children,
  className = "",
  id,
}: {
  title: string;
  description?: string;
  icon: IconName;
  href?: string;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={`${ui.panel} ${className}`}
    >
      <header className={ui.panelHeader}>
        <div className={ui.panelIdentity}>
          <span className={ui.panelIcon}>
            <Icon name={icon} size={19} />
          </span>

          <div>
            <h2>{title}</h2>

            {description && <p>{description}</p>}
          </div>
        </div>

        {href && (
          <Link href={href} className={ui.panelLink}>
            View All
            <Icon name="arrow" size={13} />
          </Link>
        )}
      </header>

      {children}
    </section>
  );
}

function Empty({ message }: { message: string }) {
  return (
    <div className={ui.emptyState}>
      <Icon name="grid" size={25} />
      <p>{message}</p>
    </div>
  );
}

function Summary({
  items,
}: {
  items: {
    label: string;
    value: string | number;
  }[];
}) {
  return (
    <dl className={ui.summary}>
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function KPI({
  label,
  value,
  note,
  icon,
  tone = "blue",
}: {
  label: string;
  value: string;
  note: string;
  icon: IconName;
  tone?: string;
}) {
  return (
    <article className={ui.kpi} data-tone={tone}>
      <div className={ui.kpiTop}>
        <span className={ui.kpiIcon}>
          <Icon name={icon} size={21} />
        </span>

        <span className={ui.kpiLabel}>{label}</span>
      </div>

      <strong className={ui.kpiValue}>{value}</strong>

      <p>{note}</p>
    </article>
  );
}

// =========================================
// COLLECTION AREA CHART
// =========================================

function RevenueChart({
  items,
}: {
  items: Collection[];
}) {
  const values = items.map((item) => {
    const value = Number(item.netCollection);
    return Number.isFinite(value) ? value : 0;
  });

  const minimum = Math.min(0, ...values);
  const maximum = Math.max(0, ...values);
  const range = maximum - minimum || 1;

  const points = values.map((value, index) => ({
    x: 15 + (index / Math.max(1, values.length - 1)) * 470,
    y: 15 + ((maximum - value) / range) * 115,
  }));

  const line = points
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ");

  const baseline =
    15 + ((maximum - 0) / range) * 115;

  const area = points.length
    ? `${line} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`
    : "";

  return (
    <div className={ui.revenueChart}>
      <div className={ui.chartHeading}>
        <span>NET COLLECTION TREND</span>
        <small>Last 6 months</small>
      </div>

      {items.length ? (
        <>
          <svg
            viewBox="0 0 500 145"
            role="img"
            aria-label="Monthly net collection trend"
          >
            <defs>
              <linearGradient
                id="revenueArea"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#8bc4ff"
                  stopOpacity=".35"
                />
                <stop
                  offset="100%"
                  stopColor="#8bc4ff"
                  stopOpacity=".02"
                />
              </linearGradient>
            </defs>

            {[15, 44, 73, 102, 130].map((y) => (
              <line
                key={y}
                x1="15"
                x2="485"
                y1={y}
                y2={y}
                stroke="white"
                strokeOpacity=".12"
                strokeDasharray="4 5"
              />
            ))}

            <line
              x1="15"
              x2="485"
              y1={baseline}
              y2={baseline}
              stroke="white"
              strokeOpacity=".28"
            />

            <path
              d={area}
              fill="url(#revenueArea)"
            />

            <path
              d={line}
              fill="none"
              stroke="#83c1ff"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {points.map((point, index) => (
              <circle
                key={items[index].month}
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#ffffff"
                stroke="#78b9ff"
                strokeWidth="2"
              >
                <title>
                  {month(items[index].month)}:{" "}
                  {money(items[index].netCollection)}
                </title>
              </circle>
            ))}
          </svg>

          <div className={ui.chartMonths}>
            {items.map((item) => (
              <span
                key={item.month}
                title={money(item.netCollection)}
              >
                {month(item.month)}
              </span>
            ))}
          </div>
        </>
      ) : (
        <p>No collection history available.</p>
      )}
    </div>
  );
}

// =========================================
// EXECUTIVE HERO
// =========================================

function ExecutiveHero({
  data,
}: {
  data: DashboardData;
}) {
  const finance = data.financeStatistics;
  const courses = data.courseStatistics;

  return (
    <section className={ui.executiveHero}>
      <div className={ui.heroDetails}>
        <div className={ui.heroTag}>
          <Icon name="activity" size={16} />
          BUSINESS PERFORMANCE
        </div>

        <p className={ui.heroLabel}>
          Total Net Collection
        </p>

        <h2>{money(finance.netCollection)}</h2>

        <p className={ui.heroDescription}>
          All-time posted payments after refunds.
        </p>

        <div className={ui.heroMetrics}>
          <div>
            <span>Courses Sold</span>
            <strong>
              {number(courses.totalCoursesSold)}
            </strong>
            <small>
              {courses.monthlyCoursesSold} this month
            </small>
          </div>

          <div>
            <span>Monthly Collection</span>
            <strong>
              {compactMoney(finance.monthlyCollection)}
            </strong>
            <small>Current month</small>
          </div>

          <div>
            <span>Today&apos;s Collection</span>
            <strong>
              {compactMoney(finance.todayCollection)}
            </strong>
            <small>Posted payments</small>
          </div>
        </div>
      </div>

      <RevenueChart items={data.collectionTrend} />
    </section>
  );
}

// =========================================
// BATCH CAPACITY MONITOR
// =========================================

function BatchCard({ batch }: { batch: Batch }) {
  const progress = Math.max(
    0,
    Math.min(100, batch.occupancyPercentage ?? 0)
  );

  const tone = batch.isFull
    ? "danger"
    : batch.availableSeats !== null &&
      batch.availableSeats <= 5
    ? "warning"
    : "success";

  return (
    <article className={ui.batchCard}>
      <div className={ui.batchHeader}>
        <span className={ui.batchCode}>
          {batch.courseCode} / {batch.batchCode}
        </span>

        <Status value={batch.status} />
      </div>

      <h3>{batch.courseName}</h3>

      {batch.title && (
        <p className={ui.batchTitle}>{batch.title}</p>
      )}

      <div className={ui.batchDates}>
        <Icon name="calendar" size={15} />
        {date(batch.startDate)} — {date(batch.endDate)}
      </div>

      {batch.schedule && (
        <div className={ui.batchDates}>
          <Icon name="clock" size={15} />
          {batch.schedule}
        </div>
      )}

      <div className={ui.seatNumbers}>
        <div>
          <small>Capacity</small>
          <strong>{batch.capacity ?? "N/A"}</strong>
        </div>

        <div>
          <small>Occupied</small>
          <strong>{batch.occupiedSeats}</strong>
        </div>

        <div data-tone={tone}>
          <small>Seats Left</small>

          <strong>
            {batch.availableSeats ?? "N/A"}
          </strong>
        </div>
      </div>

      {batch.capacity !== null ? (
        <>
          <div
            className={ui.progress}
            role="progressbar"
            aria-label="Seat occupancy"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              data-tone={tone}
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className={ui.progressCaption}>
            <span>
              {percentage(batch.occupancyPercentage)}{" "}
              occupied
            </span>

            <strong data-tone={tone}>
              {batch.isFull
                ? "Batch Full"
                : `${batch.availableSeats} available`}
            </strong>
          </div>
        </>
      ) : (
        <p className={ui.footnote}>
          Seat capacity has not been configured.
        </p>
      )}

      <div className={ui.batchFooter}>
        <span>Active {batch.activeStudents}</span>
        <span>Pending {batch.pendingStudents}</span>
        <span>On hold {batch.onHoldStudents}</span>
      </div>
    </article>
  );
}

function BatchMonitor({
  data,
}: {
  data: DashboardData;
}) {
  const [filter, setFilter] =
    useState<"ALL" | "RUNNING" | "PLANNED">("ALL");

  const batches = data.batchOverview.filter(
    (batch) =>
      filter === "ALL" || batch.status === filter
  );

  const seats = data.seatStatistics;

  return (
    <Panel
      id="batches"
      title="Batch Capacity Monitor"
      description="Real-time seat allocation and batch schedules."
      icon="layers"
    >
      <div className={ui.batchOverview}>
        <div>
          <span>Total Capacity</span>
          <strong>{number(seats.totalCapacity)}</strong>
        </div>

        <div>
          <span>Occupied Seats</span>
          <strong>{number(seats.occupiedSeats)}</strong>
        </div>

        <div>
          <span>Available Seats</span>
          <strong className={ui.greenText}>
            {number(seats.availableSeats)}
          </strong>
        </div>

        <div>
          <span>Occupancy Rate</span>
          <strong>
            {percentage(seats.occupancyPercentage)}
          </strong>
        </div>
      </div>

      <div className={ui.filters}>
        {(
          [
            ["ALL", "All Batches"],
            ["RUNNING", "Running"],
            ["PLANNED", "Planned"],
          ] as const
        ).map(([value, label]) => (
          <button
            type="button"
            key={value}
            aria-pressed={filter === value}
            data-active={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {batches.length ? (
        <div className={ui.batchGrid}>
          {batches.map((batch) => (
            <BatchCard key={batch.id} batch={batch} />
          ))}
        </div>
      ) : (
        <Empty message="No batches in this category." />
      )}

      <p className={ui.footnote}>
        Capacity totals include configured running and
        planned batches only.{" "}
        {seats.batchesWithoutCapacity} batch(es) have
        no capacity set.
      </p>
    </Panel>
  );
}

// =========================================
// COURSE SALES
// =========================================

function CourseSales({
  courses,
}: {
  courses: Course[];
}) {
  const [period, setPeriod] =
    useState<"all" | "month">("all");

  const sold = (course: Course) =>
    period === "all"
      ? course.coursesSold
      : course.monthlyCoursesSold;

  const sorted = [...courses].sort(
    (a, b) => sold(b) - sold(a)
  );

  const max = Math.max(1, ...sorted.map(sold));

  const total = sorted.reduce(
    (sum, course) => sum + sold(course),
    0
  );

  return (
    <Panel
      title="Course Sales"
      description="Confirmed course enrollment performance."
      icon="chart"
    >
      <div className={ui.salesHeadline}>
        <div>
          <small>Courses Sold</small>
          <strong>{number(total)}</strong>
        </div>

        <div className={ui.filters}>
          <button
            type="button"
            data-active={period === "all"}
            aria-pressed={period === "all"}
            onClick={() => setPeriod("all")}
          >
            All Time
          </button>

          <button
            type="button"
            data-active={period === "month"}
            aria-pressed={period === "month"}
            onClick={() => setPeriod("month")}
          >
            This Month
          </button>
        </div>
      </div>

      {sorted.length ? (
        <div className={ui.salesChart}>
          {sorted.map((course, index) => (
            <div key={course.id}>
              <div className={ui.salesLabel}>
                <span>
                  <small>
                    {String(index + 1).padStart(2, "0")}
                  </small>
                  {course.name}
                </span>

                <strong>{sold(course)}</strong>
              </div>

              <div className={ui.progress}>
                <div
                  style={{
                    width: `${(sold(course) / max) * 100}%`,
                  }}
                />
              </div>

              <p>
                {course.code} · {course.pendingEnrollments}{" "}
                pending
              </p>
            </div>
          ))}
        </div>
      ) : (
        <Empty message="No course information available." />
      )}

      <p className={ui.footnote}>
        Sales represent active and completed enrollments.
        Monthly figures use enrollment dates, not payment
        or confirmation dates.
      </p>
    </Panel>
  );
}

// =========================================
// DONUT CHART
// =========================================

function Donut({
  items,
  center,
  caption,
}: {
  items: {
    label: string;
    value: number;
    color: string;
  }[];
  center: string;
  caption: string;
}) {
  const total = items.reduce(
    (sum, item) => sum + item.value,
    0
  );

  let offset = 0;

  const segments = items.map((item) => {
    const start = offset;

    offset += total
      ? (item.value / total) * 100
      : 0;

    return `${item.color} ${start}% ${offset}%`;
  });

  return (
    <div className={ui.donutLayout}>
      <div
        className={ui.donut}
        style={{
          background: total
            ? `conic-gradient(${segments.join(",")})`
            : "#e9eef5",
        }}
      >
        <div className={ui.donutCenter}>
          <strong>{center}</strong>
          <small>{caption}</small>
        </div>
      </div>

      <div className={ui.donutLegend}>
        {items.map((item) => (
          <div key={item.label}>
            <i style={{ background: item.color }} />
            <span>{item.label}</span>
            <strong>{number(item.value)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

// =========================================
// ADMISSION ANALYTICS
// =========================================

function AdmissionAnalytics({
  data,
}: {
  data: DashboardData;
}) {
  const a = data.admissionStatistics;

  const other = Math.max(
    0,
    a.totalAdmissions -
      a.pendingAdmissions -
      a.approvedAdmissions -
      a.enrolledAdmissions -
      a.rejectedAdmissions
  );

  const items = [
    {
      label: "Approved",
      value: a.approvedAdmissions,
      color: "#1768d4",
    },
    {
      label: "Enrolled",
      value: a.enrolledAdmissions,
      color: "#17a67a",
    },
    {
      label: "Pending",
      value: a.pendingAdmissions,
      color: "#efa43f",
    },
    {
      label: "Rejected",
      value: a.rejectedAdmissions,
      color: "#dc6374",
    },
    {
      label: "Other",
      value: other,
      color: "#94a3b8",
    },
  ];

  return (
    <Panel
      id="admissions"
      title="Admission Analytics"
      description="Current application status distribution."
      icon="admission"
      href="/admin/dashboard/admission-management"
    >
      <Donut
        items={items}
        center={number(a.totalAdmissions)}
        caption="Applications"
      />

      <Summary
        items={Object.entries(a.statusBreakdown).map(
          ([key, value]) => ({
            label: status(key),
            value: number(value),
          })
        )}
      />
    </Panel>
  );
}

// =========================================
// FINANCE ANALYTICS
// =========================================

function FinanceOverview({
  data,
}: {
  data: DashboardData;
}) {
  const f = data.financeStatistics;

  return (
    <Panel
      id="finance"
      title="Financial Intelligence"
      description="Fee accounts and posted transaction overview."
      icon="wallet"
    >
      <div className={ui.financeFeature}>
        <span>Outstanding Fees</span>

        <strong>{money(f.outstandingFees)}</strong>

        <small>
          {f.accountsWithDue} fee accounts with balance
        </small>
      </div>

      <Summary
        items={[
          {
            label: "Total Course Fee",
            value: money(f.totalCourseFee),
          },
          {
            label: "Total Discount",
            value: money(f.totalDiscount),
          },
          {
            label: "Net Payable",
            value: money(f.netPayable),
          },
          {
            label: "Total Collection",
            value: money(f.totalCollection),
          },
          {
            label: "Total Refund",
            value: money(f.totalRefund),
          },
          {
            label: "Net Collection",
            value: money(f.netCollection),
          },
          {
            label: "Credit Balance",
            value: money(f.creditBalance),
          },
          {
            label: "Today's Collection",
            value: money(f.todayCollection),
          },
          {
            label: "Today's Refund",
            value: money(f.todayRefund),
          },
          {
            label: "Monthly Collection",
            value: money(f.monthlyCollection),
          },
          {
            label: "Monthly Refund",
            value: money(f.monthlyRefund),
          },
          {
            label: "Total Fee Accounts",
            value: number(f.totalFeeAccounts),
          },
        ]}
      />
    </Panel>
  );
}

// =========================================
// OPERATIONAL ALERTS
// =========================================

function OperationalAlerts({
  data,
}: {
  data: DashboardData;
}) {
  const a = data.alerts;

  const [selectedAlert, setSelectedAlert] =
    useState<AlertDetailsType | null>(null);

  const items: {
    label: string;
    count: number;
    icon: IconName;
    tone: string;
    details?: AlertDetailsType;
  }[] = [
    {
      label: "Pending Admissions",
      count: a.pendingAdmissions,
      icon: "admission",
      tone: "warning",
      details: "pending-admissions",
    },
    {
      label: "Batches Almost Full",
      count: a.lowSeatBatches.length,
      icon: "seat",
      tone: "warning",
    },
    {
      label: "Full Batches",
      count: a.fullBatches.length,
      icon: "layers",
      tone: "danger",
    },
    {
      label: "Capacity Not Configured",
      count: a.batchesWithoutCapacity,
      icon: "alert",
      tone: "warning",
    },
    {
      label: "Overdue Class Sessions",
      count: a.overdueClasses,
      icon: "clock",
      tone: "danger",
    },
    {
      label: "Accounts With Due",
      count: a.accountsWithDue,
      icon: "wallet",
      tone: "danger",
      details: "accounts-with-due",
    },
  ];

  const active = items.filter(
    (item) => item.count > 0
  );

  return (
    <>
      <Panel
        title="Attention Required"
        description="Important actions and operational priorities."
        icon="alert"
      >
        {active.length ? (
          <div className={ui.alertList}>
            {active.map((item) => {
              const content = (
                <>
                  <span className={ui.alertIcon}>
                    <Icon
                      name={item.icon}
                      size={18}
                    />
                  </span>

                  <span>{item.label}</span>

                  <strong>{item.count}</strong>
                </>
              );

              const details = item.details;

              if (details) {
                return (
                  <button
                    key={item.label}
                    type="button"
                    className={`${ui.alertRow} ${alertStyles.alertButton}`}
                    data-tone={item.tone}
                    aria-haspopup="dialog"
                    aria-label={`View ${item.label}: ${item.count} records`}
                    title={`View ${item.label}`}
                    onClick={() =>
                      setSelectedAlert(details)
                    }
                  >
                    {content}

                    <svg
                      className={alertStyles.alertArrow}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m9 6 6 6-6 6" />
                    </svg>
                  </button>
                );
              }

              return (
                <div
                  key={item.label}
                  className={ui.alertRow}
                  data-tone={item.tone}
                >
                  {content}
                </div>
              );
            })}
          </div>
        ) : (
          <div className={ui.allClear}>
            <Icon name="check" size={35} />

            <strong>All Clear</strong>

            <p>
              No outstanding operational alerts.
            </p>
          </div>
        )}

        {[
          ...a.fullBatches,
          ...a.lowSeatBatches,
        ].map((batch) => (
          <div
            className={ui.alertBatch}
            key={batch.id}
          >
            <div>
              <strong>
                {batch.courseName}
              </strong>

              <small>
                {batch.batchCode}
              </small>
            </div>

            <span>
              {batch.isFull
                ? "Full"
                : `${batch.availableSeats} left`}
            </span>
          </div>
        ))}
      </Panel>

      {selectedAlert && (
        <AlertDetailsModal
          key={selectedAlert}
          type={selectedAlert}
          onClose={() =>
            setSelectedAlert(null)
          }
        />
      )}
    </>
  );
}

// =========================================
// COURSE PERFORMANCE TABLE
// =========================================

function CourseTable({
  courses,
}: {
  courses: Course[];
}) {
  return (
    <Panel
      title="Course Performance Report"
      description="Detailed course-wise enrollment and sales value."
      icon="book"
    >
      {courses.length ? (
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Course</th>
                <th>Status</th>
                <th>Enrollments</th>
                <th>Sold</th>
                <th>This Month</th>
                <th>Pending</th>
                <th>Enrollment Value</th>
              </tr>
            </thead>

            <tbody>
              {courses.map((course) => (
                <tr key={course.id}>
                  <td>
                    <div className={ui.tableIdentity}>
                      <span className={ui.tableIcon}>
                        <Icon name="book" size={17} />
                      </span>

                      <div>
                        <strong>{course.name}</strong>
                        <small>{course.code}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <Status value={course.status} />
                  </td>

                  <td>{course.totalEnrollments}</td>

                  <td className={ui.boldText}>
                    {course.coursesSold}
                  </td>

                  <td>{course.monthlyCoursesSold}</td>
                  <td>{course.pendingEnrollments}</td>

                  <td className={ui.boldText}>
                    {money(course.enrollmentValue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty message="No course records available." />
      )}

      <p className={ui.footnote}>
        Enrollment value is the recorded course fee
        before fee account adjustments and discounts.
      </p>
    </Panel>
  );
}

// =========================================
// COLLECTION HISTORY
// =========================================

function CollectionHistory({
  items,
}: {
  items: Collection[];
}) {
  return (
    <Panel
      title="Monthly Collection Report"
      description="Six-month payment, refund and net collection history."
      icon="chart"
    >
      {items.length ? (
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Month</th>
                <th>Collection</th>
                <th>Refund</th>
                <th>Net Collection</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item) => (
                <tr key={item.month}>
                  <td>{month(item.month)}</td>
                  <td>{money(item.collection)}</td>
                  <td>{money(item.refund)}</td>
                  <td className={ui.boldText}>
                    {money(item.netCollection)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty message="No collection history." />
      )}
    </Panel>
  );
}

// =========================================
// ATTENDANCE ANALYTICS
// =========================================

function AttendanceAnalytics({
  data,
}: {
  data: DashboardData;
}) {
  const a = data.attendanceStatistics;

  return (
    <Panel
      title="Attendance Analytics"
      description="Overall attendance across non-cancelled sessions."
      icon="attendance"
      href="/admin/dashboard/attendance-management"
    >
      <Donut
        center={percentage(a.attendancePercentage)}
        caption="Attendance Rate"
        items={[
          {
            label: "Present",
            value: a.present,
            color: "#17a67a",
          },
          {
            label: "Absent",
            value: a.absent,
            color: "#dc6374",
          },
          {
            label: "Late",
            value: a.late,
            color: "#efa43f",
          },
          {
            label: "Excused",
            value: a.excused,
            color: "#94a3b8",
          },
        ]}
      />

      <Summary
        items={[
          {
            label: "Total Marked Records",
            value: a.totalMarked,
          },
          {
            label: "Attended Records",
            value: a.attendedClasses,
          },
          {
            label: "Counted Records",
            value: a.countedClasses,
          },
        ]}
      />

      <p className={ui.footnote}>
        Present and late count as attended. Excused
        records are excluded from the attendance rate.
      </p>
    </Panel>
  );
}

// =========================================
// API
// =========================================

async function fetchDashboard(
  signal: AbortSignal
): Promise<DashboardData> {
  const response = await authenticatedFetch(
    "/dashboard/overview",
    {
      method: "GET",
      signal,
    }
  );

  if (response.status === 401) {
    throw new Error(
      "Your session has expired. Please sign in again."
    );
  }

  if (response.status === 403) {
    throw new Error(
      "You do not have permission to view dashboard statistics."
    );
  }

  if (!response.ok) {
    throw new Error(
      `Unable to load dashboard (${response.status}).`
    );
  }

  const data =
    (await response.json()) as DashboardData;

  if (
    !data.metrics ||
    !data.studentStatistics ||
    !data.admissionStatistics ||
    !data.courseStatistics ||
    !data.batchStatistics ||
    !data.seatStatistics ||
    !data.financeStatistics ||
    !data.academicStatistics ||
    !data.attendanceStatistics ||
    !data.alerts ||
    !Array.isArray(data.batchOverview) ||
    !Array.isArray(data.coursePerformance) ||
    !Array.isArray(data.collectionTrend) ||
    !Array.isArray(data.recentApplications) ||
    !Array.isArray(data.upcomingClasses) ||
    !Array.isArray(data.recentTransactions)
  ) {
    throw new Error(
      "Dashboard API is not updated. Check the backend version."
    );
  }

  return data;
}

// =========================================
// MAIN DASHBOARD
// =========================================

export default function AdminDashboardPage() {
  const user = useAdmin();

  const canViewStatistics = [
    "SUPER_ADMIN",
    "ADMIN",
  ].includes(user.role);

  const [data, setData] =
    useState<DashboardData | null>(null);

  const [loading, setLoading] =
    useState(canViewStatistics);

  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!canViewStatistics) {
      setData(null);
      setLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError("");
      setData(null);

      try {
        const result = await fetchDashboard(
          controller.signal
        );

        if (!controller.signal.aborted) {
          setData(result);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        setData(null);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load dashboard."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => controller.abort();
  }, [reload, user.id, canViewStatistics]);

  return (
    <main className={`${styles.content} ${ui.dashboard}`}>
      {/* WELCOME HEADER */}

      <header className={ui.welcome}>
        <div>
          <div className={ui.eyebrow}>
            <span />
            SKYHUB INTELLIGENCE
          </div>

          <h1>Welcome back, {user.name}.</h1>

          <p>
            A complete view of your academy&apos;s
            performance and operations.
          </p>
        </div>

        {canViewStatistics && (
          <div className={ui.headerActions}>
            <div className={ui.connection}>
              <i
                data-active={
                  !!data && !loading && !error
                }
              />

              {loading
                ? "Synchronizing"
                : error
                ? "Connection error"
                : data
                ? "Database connected"
                : "Not connected"}
            </div>

            <button
              type="button"
              className={ui.refresh}
              disabled={loading}
              onClick={() =>
                setReload((value) => value + 1)
              }
            >
              <Icon name="refresh" size={16} />
              {loading ? "Syncing..." : "Refresh Data"}
            </button>
          </div>
        )}
      </header>

      {canViewStatistics && data && (
        <div className={ui.dashboardToolbar}>
          <nav aria-label="Dashboard sections">
            {[
              ["overview", "Overview"],
              ["batches", "Batches"],
              ["admissions", "Admissions"],
              ["courses", "Courses"],
              ["finance", "Finance"],
["academics", "Academics"],
["lifecycle", "Student Lifecycle"],
            ].map(([id, label]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>

          <small>
            Updated {dateTime(data.lastUpdated)} BDT
          </small>
        </div>
      )}

      {/* ERROR STATE */}

      {canViewStatistics && error && (
        <div
          className={styles.dashboardError}
          role="alert"
        >
          <div>
            <strong>Unable to load dashboard</strong>
            <p>{error}</p>
          </div>

          <button
            type="button"
            className={ui.refresh}
            onClick={() =>
              setReload((value) => value + 1)
            }
          >
            Try Again
          </button>
        </div>
      )}

      {/* STAFF ACCESS */}

      {!canViewStatistics && (
        <div className={styles.restrictedNotice}>
          <strong>Welcome to your workspace</strong>

          <p>
            Dashboard statistics are available to
            authorized administrators only.
          </p>
        </div>
      )}

      {/* LOADING STATE */}

      {canViewStatistics && loading && (
        <div className={ui.loading} role="status">
          <span className={styles.loadingSpinner} />
          <strong>Loading Academy Intelligence</strong>
          <p>Synchronizing operational data...</p>
        </div>
      )}

      {/* DASHBOARD CONTENT */}

      {canViewStatistics && data && !loading && (
        <>
          <div id="overview" className={ui.anchor}>
            <ExecutiveHero data={data} />
          </div>

          <div className={ui.sectionHeading}>
            <div>
              <span>KEY PERFORMANCE INDICATORS</span>
              <h2>Academy at a Glance</h2>
            </div>
          </div>

          <section className={ui.kpiGrid}>
            <KPI
              label="Total Students"
              value={number(data.metrics.totalStudents)}
              note={`${data.metrics.activeStudents} active · ${data.metrics.inactiveStudents} inactive`}
              icon="users"
            />

            <KPI
              label="Total Admissions"
              value={number(
                data.admissionStatistics.totalAdmissions
              )}
              note={`${data.admissionStatistics.pendingAdmissions} pending · ${data.admissionStatistics.approvedAdmissions} approved`}
              icon="admission"
              tone="cyan"
            />

            <KPI
              label="Courses Sold"
              value={number(
                data.courseStatistics.totalCoursesSold
              )}
              note={`${data.courseStatistics.monthlyCoursesSold} enrolled this month`}
              icon="sales"
              tone="green"
            />

            <KPI
              label="Running Batches"
              value={number(
                data.batchStatistics.runningBatches
              )}
              note={`${data.batchStatistics.plannedBatches} planned · ${data.batchStatistics.totalBatches} total`}
              icon="layers"
              tone="purple"
            />

            <KPI
              label="Available Seats"
              value={number(
                data.seatStatistics.availableSeats
              )}
              note={`${data.seatStatistics.occupiedSeats}/${data.seatStatistics.totalCapacity} occupied · known capacity`}
              icon="seat"
              tone="green"
            />

            <KPI
              label="Active Courses"
              value={number(
                data.courseStatistics.activeCourses
              )}
              note={`${data.courseStatistics.totalCourses} total courses`}
              icon="book"
              tone="purple"
            />

            <KPI
              label="Outstanding Fees"
              value={money(
                data.financeStatistics.outstandingFees
              )}
              note={`${data.financeStatistics.accountsWithDue} accounts with balance`}
              icon="wallet"
              tone="orange"
            />

            <KPI
              label="Attendance Rate"
              value={percentage(
                data.attendanceStatistics
                  .attendancePercentage
              )}
              note={`${data.attendanceStatistics.totalMarked} marked records`}
              icon="attendance"
              tone="cyan"
            />
          </section>

          {/* ANALYTICS BENTO */}

          <div id="courses" className={ui.bentoGrid}>
            <CourseSales
              courses={data.coursePerformance}
            />

            <AdmissionAnalytics data={data} />
          </div>

          {/* BATCH MONITOR */}

          <BatchMonitor data={data} />

          {/* FINANCE & OPERATIONAL ALERTS */}

          <div className={ui.bentoGrid}>
            <FinanceOverview data={data} />
            <OperationalAlerts data={data} />
          </div>

          {/* COURSE PERFORMANCE */}

          <CourseTable
            courses={data.coursePerformance}
          />

          {/* ACADEMIC OVERVIEW */}

          <div
            id="academics"
            className={ui.sectionHeading}
          >
            <div>
              <span>ACADEMIC OPERATIONS</span>
              <h2>Class & Student Performance</h2>
            </div>
          </div>

          <div className={ui.academicGrid}>
            <KPI
              label="Today's Classes"
              value={number(
                data.academicStatistics.todayClasses
              )}
              note="Non-cancelled classes today"
              icon="calendar"
            />

            <KPI
              label="Upcoming Classes"
              value={number(
                data.academicStatistics.upcomingClasses
              )}
              note="Scheduled today or later"
              icon="clock"
              tone="purple"
            />

            <KPI
              label="Completed Classes"
              value={number(
                data.academicStatistics.completedClasses
              )}
              note="Completed class sessions"
              icon="check"
              tone="green"
            />

            <KPI
              label="Overdue Classes"
              value={number(
                data.academicStatistics.overdueClasses
              )}
              note="Past scheduled sessions"
              icon="alert"
              tone="orange"
            />
          </div>

          <div className={ui.equalGrid}>
            <AttendanceAnalytics data={data} />

            <Panel
              title="Upcoming Classes"
              description="Next scheduled academy sessions."
              icon="calendar"
              href="/admin/dashboard/attendance-management"
            >
              {data.upcomingClasses.length ? (
                <div className={ui.activityList}>
                  {data.upcomingClasses.map(
                    (session) => (
                      <article
                        key={session.id}
                        className={ui.activityRow}
                      >
                        <div className={ui.dateTile}>
                          <strong>
                            {session.sessionDate.slice(
                              8,
                              10
                            )}
                          </strong>

                          <small>
                            {new Intl.DateTimeFormat(
                              "en",
                              {
                                month: "short",
                                timeZone: "Asia/Dhaka",
                              }
                            ).format(
                              new Date(session.sessionDate)
                            )}
                          </small>
                        </div>

                        <div className={ui.activityInfo}>
                          <strong>{session.topic}</strong>
                          <p>{session.course.name}</p>

                          <small>
                            {session.batch.batchCode}
                            {" · "}
                            {time(session.startTime)}
                            {session.endTime
                              ? ` – ${time(session.endTime)}`
                              : ""}
                          </small>
                        </div>

                        <Status value={session.status} />
                      </article>
                    )
                  )}
                </div>
              ) : (
                <Empty message="No upcoming classes." />
              )}
            </Panel>
          </div>

          {/* DETAILED OPERATIONAL BREAKDOWN */}

          <div className={ui.threeGrid}>
            <Panel
              title="Enrollment Breakdown"
              icon="users"
              description="All enrollment statuses."
            >
              <Summary
                items={[
                  {
                    label: "Total Enrollments",
                    value:
                      data.courseStatistics.totalEnrollments,
                  },
                  ...[
                    ["Pending", data.courseStatistics.pendingEnrollments],
                    ["Active", data.courseStatistics.activeEnrollments],
                    ["On Hold", data.courseStatistics.onHoldEnrollments],
                    ["Completed", data.courseStatistics.completedEnrollments],
                    ["Cancelled", data.courseStatistics.cancelledEnrollments],
                    ["Withdrawn", data.courseStatistics.withdrawnEnrollments],
                    ["Transferred Status", data.courseStatistics.transferredEnrollments],
                  ].map(([label, value]) => ({
                    label: String(label),
                    value,
                  })),
                ]}
              />
            </Panel>

            <Panel
              title="Batch Lifecycle"
              icon="layers"
              description="Complete batch status overview."
            >
              <Summary
                items={[
                  {
                    label: "Total Batches",
                    value: data.batchStatistics.totalBatches,
                  },
                  {
                    label: "Running",
                    value: data.batchStatistics.runningBatches,
                  },
                  {
                    label: "Planned",
                    value: data.batchStatistics.plannedBatches,
                  },
                  {
                    label: "Completed",
                    value: data.batchStatistics.completedBatches,
                  },
                  {
                    label: "Cancelled",
                    value: data.batchStatistics.cancelledBatches,
                  },
                ]}
              />
            </Panel>

            <Panel
              title="Academic Progress"
              icon="book"
              description="Overall class session statistics."
            >
              <Summary
                items={[
                  {
                    label: "Total Classes",
                    value: data.academicStatistics.totalClasses,
                  },
                  {
                    label: "Scheduled",
                    value: data.academicStatistics.scheduledClasses,
                  },
                  {
                    label: "Completed",
                    value: data.academicStatistics.completedClasses,
                  },
                  {
                    label: "Cancelled",
                    value: data.academicStatistics.cancelledClasses,
                  },
                  {
                    label: "Overdue",
                    value: data.academicStatistics.overdueClasses,
                  },
                ]}
              />
            </Panel>
          </div>

          <CollectionHistory
  items={data.collectionTrend}
/>

{/* STUDENT LIFECYCLE ANALYTICS */}

<LifecycleDashboard
  key={user.id}
  reload={reload}
/>

{/* RECENT ACTIVITY */}

          <div className={ui.sectionHeading}>
            <div>
              <span>RECENT ACTIVITY</span>
              <h2>Latest Academy Updates</h2>
            </div>
          </div>

          <div className={ui.equalGrid}>
            <Panel
              title="Recent Applications"
              description="Latest student admission activity."
              icon="admission"
              href="/admin/dashboard/admission-management"
            >
              {data.recentApplications.length ? (
                <div className={ui.activityList}>
                  {data.recentApplications.map(
                    (application) => (
                      <article
                        className={ui.activityRow}
                        key={application.id}
                      >
                        <div className={ui.personAvatar}>
                          {application.fullName
                            .trim()
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((part) =>
                              part.charAt(0).toUpperCase()
                            )
                            .join("")}
                        </div>

                        <div className={ui.activityInfo}>
                          <strong>
                            {application.fullName}
                          </strong>

                          <p>
                            {application.preferredCourse ||
                              "Course not selected"}
                          </p>

                          <small>
                            {application.applicationId}
                          </small>
                        </div>

                        <div className={ui.activityMeta}>
                          <Status
                            value={application.status}
                          />

                          <small>
                            {date(application.createdAt)}
                          </small>
                        </div>
                      </article>
                    )
                  )}
                </div>
              ) : (
                <Empty message="No recent applications." />
              )}
            </Panel>

            <Panel
              title="Recent Transactions"
              description="Latest posted payments and refunds."
              icon="wallet"
            >
              {data.recentTransactions.length ? (
                <div className={ui.activityList}>
                  {data.recentTransactions.map(
                    (transaction) => (
                      <article
                        className={ui.activityRow}
                        key={transaction.id}
                      >
                        <div
                          className={ui.transactionIcon}
                          data-refund={
                            transaction.type === "REFUND"
                          }
                        >
                          <Icon
                            name={
                              transaction.type === "REFUND"
                                ? "refund"
                                : "wallet"
                            }
                            size={19}
                          />
                        </div>

                        <div className={ui.activityInfo}>
                          <strong>
                            {transaction.courseName}
                          </strong>

                          <p>
                            {transaction.batchCode}
                            {" · "}
                            {status(transaction.method)}
                          </p>

                          <small>
                            {date(transaction.transactionDate)}
                          </small>
                        </div>

                        <div className={ui.activityMeta}>
                          <strong
                            className={
                              transaction.type === "REFUND"
                                ? ui.redText
                                : ui.greenText
                            }
                          >
                            {transaction.type === "REFUND"
                              ? "−"
                              : "+"}
                            {money(transaction.amount)}
                          </strong>

                          <Status value={transaction.type} />
                        </div>
                      </article>
                    )
                  )}
                </div>
              ) : (
                <Empty message="No recent transactions." />
              )}
            </Panel>
          </div>
        </>
      )}

      {/* ACCOUNT */}

      <Panel
        title="My Account"
        description="Your verified account information."
        icon="users"
      >
        <div className={ui.accountGrid}>
          <div>
            <small>Full Name</small>
            <strong>{user.name}</strong>
          </div>

          <div>
            <small>Email Address</small>
            <strong>{user.email}</strong>
          </div>

          <div>
            <small>Account Role</small>
            <strong>
              {user.role.replace(/_/g, " ")}
            </strong>
          </div>
        </div>
      </Panel>

      <footer className={ui.footer}>
        <span>SkyHub Aviation Academy</span>
        <small>
          © {new Date().getFullYear()} · Academy Intelligence
        </small>
      </footer>
    </main>
  );
}